(function () {
  "use strict";

  const DEFAULT_COLLECTION_NAME = "weekly_rankings";
  const MIN_QUALIFY_SCORE = 14000;
  const MAX_TOTAL_SCORE = 15000;
  const MAX_NAME_WIDTH = 20;
  const CACHE_TTL_MS = 60 * 1000;
  const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
  const LOCAL_RANK_PREFIX = "iro_guesser_flags_local_weekly_ranking_";
  const PLAYER_ID_KEY = "iro_guesser_flags_player_id";
  const WEEKLY_REG_PREFIX = "iro_guesser_flags_weekly_reg_";
  const WEEKLY_LOCK_KEY = "iro_guesser_flags_weekly_lock";
  const LOCKED_MESSAGE =
    "満点（15,000pt）10名達成のため、今週のランキング更新は終了しました（次回リセット：日曜 0:00）";

  const cacheByWeek = new Map();
  let sdkPromise = null;

  function getCollectionName() {
    const cfg = window.IRO_FIREBASE_CONFIG;
    if (
      cfg &&
      typeof cfg.collectionName === "string" &&
      cfg.collectionName.trim().length > 0
    ) {
      return cfg.collectionName.trim();
    }
    return DEFAULT_COLLECTION_NAME;
  }

  // JST基準で直近の日曜日（getUTCDay() === 0）の日付文字列 YYYY-MM-DD を返す
  function getJstWeekKey(nowMs = Date.now()) {
    const jst = new Date(nowMs + JST_OFFSET_MS);
    const dayOfWeek = jst.getUTCDay();
    const sundayUtc = new Date(
      Date.UTC(
        jst.getUTCFullYear(),
        jst.getUTCMonth(),
        jst.getUTCDate() - dayOfWeek
      )
    );
    const y = sundayUtc.getUTCFullYear();
    const m = String(sundayUtc.getUTCMonth() + 1).padStart(2, "0");
    const d = String(sundayUtc.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  // 次回日曜 0:00 JST までのカウントダウン文字列（24時間以上は「○日 HH:MM:SS」、未満は「HH:MM:SS」）
  function getJstWeeklyCountdown(nowMs = Date.now()) {
    const jst = new Date(nowMs + JST_OFFSET_MS);
    const dayOfWeek = jst.getUTCDay();
    const daysUntilNextSunday = 7 - dayOfWeek;
    const nextResetJstAsUtcMs = Date.UTC(
      jst.getUTCFullYear(),
      jst.getUTCMonth(),
      jst.getUTCDate() + daysUntilNextSunday,
      0,
      0,
      0,
      0
    );
    const diffMs = Math.max(0, nextResetJstAsUtcMs - jst.getTime());
    const remSec = Math.max(0, Math.ceil(diffMs / 1000));
    const days = Math.floor(remSec / 86400);
    const remInDay = remSec % 86400;
    const hh = String(Math.floor(remInDay / 3600)).padStart(2, "0");
    const mm = String(Math.floor((remInDay % 3600) / 60)).padStart(2, "0");
    const ss = String(remInDay % 60).padStart(2, "0");
    if (days > 0) {
      return `${days}日 ${hh}:${mm}:${ss}`;
    }
    return `${hh}:${mm}:${ss}`;
  }

  function generateUuidV4() {
    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      return crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function getPlayerId() {
    try {
      const existing = window.localStorage.getItem(PLAYER_ID_KEY);
      if (existing && existing.length >= 8 && existing.length <= 64) {
        return existing;
      }
      const created = generateUuidV4();
      window.localStorage.setItem(PLAYER_ID_KEY, created);
      return created;
    } catch (_err) {
      return generateUuidV4();
    }
  }

  function getWeeklyRegistration(weekId = getJstWeekKey()) {
    try {
      const raw = window.localStorage.getItem(`${WEEKLY_REG_PREFIX}${weekId}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed.playerId !== "string" ||
        typeof parsed.name !== "string" ||
        typeof parsed.score !== "number"
      ) {
        return null;
      }
      return parsed;
    } catch (_err) {
      return null;
    }
  }

  function saveWeeklyRegistration(weekId, info) {
    try {
      window.localStorage.setItem(
        `${WEEKLY_REG_PREFIX}${weekId}`,
        JSON.stringify(info)
      );
    } catch (_err) {
      // ignore storage errors
    }
  }

  function isHalfWidthCodePoint(cp) {
    return (cp >= 0x0020 && cp <= 0x007e) || (cp >= 0xff61 && cp <= 0xff9f);
  }

  function getDisplayWidth(str) {
    let width = 0;
    for (const ch of String(str || "")) {
      const cp = ch.codePointAt(0);
      width += isHalfWidthCodePoint(cp) ? 1 : 2;
    }
    return width;
  }

  function clampDisplayWidth(str, maxWidth = MAX_NAME_WIDTH) {
    let out = "";
    let width = 0;
    const cleaned = String(str || "").replace(/[\r\n\t]+/g, " ").trim();
    for (const ch of cleaned) {
      const cp = ch.codePointAt(0);
      const w = isHalfWidthCodePoint(cp) ? 1 : 2;
      if (width + w > maxWidth) break;
      out += ch;
      width += w;
    }
    return out;
  }

  function sanitizePlayerName(str) {
    const clamped = clampDisplayWidth(str, MAX_NAME_WIDTH).trim();
    return clamped.length > 0 ? clamped : "名無し";
  }

  function isFirebaseConfigured() {
    const cfg = window.IRO_FIREBASE_CONFIG;
    if (!cfg || typeof cfg !== "object") return false;
    const vals = [cfg.apiKey, cfg.projectId, cfg.appId];
    return vals.every(
      (v) =>
        typeof v === "string" &&
        v.trim().length > 0 &&
        !v.includes("YOUR_")
    );
  }

  async function ensureFirestore() {
    if (!isFirebaseConfigured()) return null;
    if (!sdkPromise) {
      sdkPromise = (async () => {
        const appMod = await import(
          "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"
        );
        const fsMod = await import(
          "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js"
        );
        const app =
          appMod.getApps().length > 0
            ? appMod.getApps()[0]
            : appMod.initializeApp(window.IRO_FIREBASE_CONFIG);
        const db = fsMod.getFirestore(app);
        return { db, fsMod };
      })().catch((err) => {
        sdkPromise = null;
        throw err;
      });
    }
    return sdkPromise;
  }

  function normalizeEntries(rawEntries) {
    if (!Array.isArray(rawEntries)) return [];
    const byPlayer = new Map();
    const legacyList = [];

    for (const e of rawEntries) {
      if (
        !e ||
        typeof e.name !== "string" ||
        typeof e.score !== "number" ||
        !Number.isFinite(e.score)
      ) {
        continue;
      }
      const normalized = {
        playerId:
          typeof e.playerId === "string" && e.playerId.length >= 8
            ? e.playerId.slice(0, 64)
            : "",
        name: sanitizePlayerName(e.name),
        score: Math.round(e.score),
        title: typeof e.title === "string" ? e.title : "国旗マスター",
        updatedAt: typeof e.updatedAt === "number" ? e.updatedAt : Date.now(),
      };

      if (normalized.playerId) {
        const prev = byPlayer.get(normalized.playerId);
        // 真に高いスコアのときのみ上書き。同点は先着順(updatedAt小)を保護する
        if (
          !prev ||
          normalized.score > prev.score ||
          (normalized.score === prev.score && normalized.updatedAt < prev.updatedAt)
        ) {
          byPlayer.set(normalized.playerId, normalized);
        }
      } else {
        normalized.playerId = "legacy-anon";
        legacyList.push(normalized);
      }
    }

    return [...byPlayer.values(), ...legacyList]
      .sort((a, b) => b.score - a.score || a.updatedAt - b.updatedAt)
      .slice(0, 10);
  }

  function isEntriesLocked(entries) {
    return (
      Array.isArray(entries) &&
      entries.length >= 10 &&
      Number(entries[9] && entries[9].score) >= MAX_TOTAL_SCORE
    );
  }

  function getWeeklyLock(weekId = getJstWeekKey()) {
    try {
      const raw = window.localStorage.getItem(WEEKLY_LOCK_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.locked !== true || parsed.weekId !== weekId) {
        return null;
      }
      const entries = normalizeEntries(parsed.entries);
      if (!isEntriesLocked(entries)) return null;
      return { weekId, entries, locked: true };
    } catch (_err) {
      return null;
    }
  }

  function saveWeeklyLock(weekId, entries) {
    const normalized = normalizeEntries(entries);
    if (!isEntriesLocked(normalized)) return false;
    try {
      window.localStorage.setItem(
        WEEKLY_LOCK_KEY,
        JSON.stringify({ weekId, entries: normalized, locked: true })
      );
      return true;
    } catch (_err) {
      return false;
    }
  }

  function loadLocalEntries(weekId) {
    try {
      const raw = window.localStorage.getItem(`${LOCAL_RANK_PREFIX}${weekId}`);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return normalizeEntries(parsed && parsed.entries);
    } catch (_err) {
      return [];
    }
  }

  function saveLocalEntries(weekId, entries) {
    try {
      window.localStorage.setItem(
        `${LOCAL_RANK_PREFIX}${weekId}`,
        JSON.stringify({ entries })
      );
    } catch (_err) {
      // ignore storage errors
    }
  }

  async function fetchWeeklyRanking(forceRefresh = false) {
    const weekId = getJstWeekKey();

    // 満点10名ロック済みの場合はFirestore参照を一切行わずlocalStorage確定TOP10のみを返す
    const lock = getWeeklyLock(weekId);
    if (lock) {
      const result = {
        weekId,
        entries: lock.entries.slice(),
        mode: "locked_cache",
        locked: true,
        fromCache: true,
      };
      cacheByWeek.set(weekId, { ...result, fetchedAt: Date.now() });
      return result;
    }

    const cached = cacheByWeek.get(weekId);
    if (!forceRefresh && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      return {
        weekId,
        entries: cached.entries.slice(),
        mode: cached.mode,
        locked: Boolean(cached.locked),
        fromCache: true,
      };
    }

    if (!isFirebaseConfigured()) {
      const entries = loadLocalEntries(weekId);
      const locked = isEntriesLocked(entries);
      if (locked) saveWeeklyLock(weekId, entries);
      const result = {
        weekId,
        entries,
        mode: "local_demo",
        locked,
        fetchedAt: Date.now(),
      };
      cacheByWeek.set(weekId, result);
      return { ...result, entries: entries.slice(), fromCache: false };
    }

    try {
      const { db, fsMod } = await ensureFirestore();
      const ref = fsMod.doc(db, getCollectionName(), weekId);
      const snap = await fsMod.getDoc(ref);
      const entries = snap.exists() ? normalizeEntries(snap.data().entries) : [];
      const locked = isEntriesLocked(entries);
      if (locked) saveWeeklyLock(weekId, entries);
      const result = {
        weekId,
        entries,
        mode: "firestore",
        locked,
        fetchedAt: Date.now(),
      };
      cacheByWeek.set(weekId, result);
      return { ...result, entries: entries.slice(), fromCache: false };
    } catch (_err) {
      const fallbackEntries = cached
        ? cached.entries.slice()
        : loadLocalEntries(weekId);
      return {
        weekId,
        entries: fallbackEntries,
        mode: "offline",
        locked: isEntriesLocked(fallbackEntries),
        fromCache: false,
      };
    }
  }

  async function submitWeeklyRanking({ name, score, title }) {
    const intScore = Math.round(Number(score) || 0);
    if (intScore < MIN_QUALIFY_SCORE || intScore > MAX_TOTAL_SCORE) {
      return {
        ok: false,
        reason: "below_threshold",
        ranked: false,
        rank: -1,
        entries: [],
        locked: false,
      };
    }

    const weekId = getJstWeekKey();
    const lock = getWeeklyLock(weekId);
    if (lock) {
      return {
        ok: false,
        reason: "week_locked",
        locked: true,
        ranked: false,
        rank: -1,
        entries: lock.entries.slice(),
        weekId,
        mode: "locked_cache",
      };
    }

    const playerId = getPlayerId();
    const safeName = sanitizePlayerName(name);
    const newEntry = {
      playerId,
      name: safeName,
      score: intScore,
      title: typeof title === "string" ? title : "国旗マスター",
      updatedAt: Date.now(),
    };

    if (!isFirebaseConfigured()) {
      const current = loadLocalEntries(weekId);
      if (isEntriesLocked(current)) {
        saveWeeklyLock(weekId, current);
        return {
          ok: false,
          reason: "week_locked",
          locked: true,
          ranked: false,
          rank: -1,
          entries: current.slice(),
          weekId,
          mode: "locked_cache",
          playerId,
          name: safeName,
        };
      }

      const existingMine = current.find((e) => e.playerId === playerId);
      const shouldUpdate = !existingMine || intScore > existingMine.score;
      const next = shouldUpdate
        ? normalizeEntries([...current, newEntry])
        : current.slice();
      const rankIdx = next.findIndex((e) => e.playerId === playerId);
      const updatedMine =
        shouldUpdate &&
        rankIdx >= 0 &&
        next[rankIdx].updatedAt === newEntry.updatedAt;

      if (updatedMine) {
        saveLocalEntries(weekId, next);
      }

      const locked = isEntriesLocked(next);
      if (locked) saveWeeklyLock(weekId, next);

      const prevReg = getWeeklyRegistration(weekId);
      saveWeeklyRegistration(weekId, {
        playerId,
        name: safeName,
        score: Math.max(intScore, (prevReg && prevReg.score) || 0),
      });

      const mode = "local_demo";
      cacheByWeek.set(weekId, {
        weekId,
        entries: next,
        mode,
        locked,
        fetchedAt: Date.now(),
      });
      return {
        ok: true,
        ranked: rankIdx >= 0,
        rank: rankIdx >= 0 ? rankIdx + 1 : -1,
        entries: next.slice(),
        weekId,
        mode,
        locked,
        playerId,
        name: safeName,
      };
    }

    try {
      const { db, fsMod } = await ensureFirestore();
      const ref = fsMod.doc(db, getCollectionName(), weekId);
      let rankIdx = -1;
      let lockedByServer = false;

      const finalEntries = await fsMod.runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        const current = snap.exists() ? normalizeEntries(snap.data().entries) : [];
        if (isEntriesLocked(current)) {
          lockedByServer = true;
          return current;
        }
        const existingMine = current.find((e) => e.playerId === playerId);
        if (existingMine && intScore <= existingMine.score) {
          rankIdx = current.findIndex((e) => e.playerId === playerId);
          return current;
        }
        const next = normalizeEntries([...current, newEntry]);
        rankIdx = next.findIndex((e) => e.playerId === playerId);
        const updatedMine =
          rankIdx >= 0 && next[rankIdx].updatedAt === newEntry.updatedAt;
        if (updatedMine) {
          tx.set(ref, { entries: next });
          return next;
        }
        return current;
      });

      const locked = lockedByServer || isEntriesLocked(finalEntries);
      if (locked) saveWeeklyLock(weekId, finalEntries);

      if (lockedByServer) {
        cacheByWeek.set(weekId, {
          weekId,
          entries: finalEntries,
          mode: "locked_cache",
          locked: true,
          fetchedAt: Date.now(),
        });
        return {
          ok: false,
          reason: "week_locked",
          locked: true,
          ranked: false,
          rank: -1,
          entries: finalEntries.slice(),
          weekId,
          mode: "locked_cache",
          playerId,
          name: safeName,
        };
      }

      const prevReg = getWeeklyRegistration(weekId);
      saveWeeklyRegistration(weekId, {
        playerId,
        name: safeName,
        score: Math.max(intScore, (prevReg && prevReg.score) || 0),
      });

      const mode = "firestore";
      cacheByWeek.set(weekId, {
        weekId,
        entries: finalEntries,
        mode,
        locked,
        fetchedAt: Date.now(),
      });
      return {
        ok: true,
        ranked: rankIdx >= 0,
        rank: rankIdx >= 0 ? rankIdx + 1 : -1,
        entries: finalEntries.slice(),
        weekId,
        mode,
        locked,
        playerId,
        name: safeName,
      };
    } catch (_err) {
      return {
        ok: false,
        reason: "network_error",
        ranked: false,
        rank: -1,
        entries: [],
        weekId,
        mode: "offline",
        locked: false,
        playerId,
        name: safeName,
      };
    }
  }

  async function autoUpdateWeeklyRankingIfHigher({ score, title }) {
    const intScore = Math.round(Number(score) || 0);
    if (intScore < MIN_QUALIFY_SCORE || intScore > MAX_TOTAL_SCORE) {
      return { ok: false, skipped: true, reason: "below_threshold" };
    }
    const weekId = getJstWeekKey();
    const lock = getWeeklyLock(weekId);
    if (lock) {
      return {
        ok: false,
        skipped: true,
        reason: "week_locked",
        locked: true,
        entries: lock.entries.slice(),
        weekId,
      };
    }
    const playerId = getPlayerId();
    const prev = getWeeklyRegistration(weekId);
    if (!prev || prev.playerId !== playerId) {
      return { ok: false, skipped: true, reason: "not_registered_this_week" };
    }
    if (intScore <= prev.score) {
      return { ok: true, skipped: true, reason: "not_higher", prev };
    }
    const res = await submitWeeklyRanking({
      name: prev.name,
      score: intScore,
      title,
    });
    return { ...res, skipped: false, name: prev.name };
  }

  window.IroGuesserRanking = {
    MIN_QUALIFY_SCORE,
    MAX_TOTAL_SCORE,
    MAX_NAME_WIDTH,
    LOCKED_MESSAGE,
    getCollectionName,
    getJstWeekKey,
    getJstWeeklyCountdown,
    getPlayerId,
    getWeeklyRegistration,
    isEntriesLocked,
    getWeeklyLock,
    saveWeeklyLock,
    getDisplayWidth,
    clampDisplayWidth,
    sanitizePlayerName,
    isFirebaseConfigured,
    fetchWeeklyRanking,
    submitWeeklyRanking,
    autoUpdateWeeklyRankingIfHigher,
  };
})();
