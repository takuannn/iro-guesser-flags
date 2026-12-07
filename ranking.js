(function () {
  "use strict";

  const COLLECTION_NAME = "daily_rankings";
  const MIN_QUALIFY_SCORE = 14000;
  const MAX_TOTAL_SCORE = 15000;
  const MAX_NAME_WIDTH = 20;
  const CACHE_TTL_MS = 60 * 1000;
  const LOCAL_RANK_PREFIX = "iro_guesser_flags_local_ranking_";
  const PLAYER_ID_KEY = "iro_guesser_flags_player_id";
  const DAILY_REG_PREFIX = "iro_guesser_flags_daily_reg_";

  const cacheByDate = new Map();
  let sdkPromise = null;

  function getJstDateKey(nowMs = Date.now()) {
    const jst = new Date(nowMs + 9 * 60 * 60 * 1000);
    const y = jst.getUTCFullYear();
    const m = String(jst.getUTCMonth() + 1).padStart(2, "0");
    const d = String(jst.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getJstCountdown(nowMs = Date.now()) {
    const jstNow = nowMs + 9 * 60 * 60 * 1000;
    const dayMs = 24 * 60 * 60 * 1000;
    const msIntoDay = ((jstNow % dayMs) + dayMs) % dayMs;
    const remSec = Math.max(0, Math.ceil((dayMs - msIntoDay) / 1000));
    const hh = String(Math.floor(remSec / 3600)).padStart(2, "0");
    const mm = String(Math.floor((remSec % 3600) / 60)).padStart(2, "0");
    const ss = String(remSec % 60).padStart(2, "0");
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

  function getTodayRegistration(dateKey = getJstDateKey()) {
    try {
      const raw = window.localStorage.getItem(`${DAILY_REG_PREFIX}${dateKey}`);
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

  function saveTodayRegistration(dateKey, info) {
    try {
      window.localStorage.setItem(
        `${DAILY_REG_PREFIX}${dateKey}`,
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

  function loadLocalEntries(dateKey) {
    try {
      const raw = window.localStorage.getItem(`${LOCAL_RANK_PREFIX}${dateKey}`);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return normalizeEntries(parsed && parsed.entries);
    } catch (_err) {
      return [];
    }
  }

  function saveLocalEntries(dateKey, entries) {
    try {
      window.localStorage.setItem(
        `${LOCAL_RANK_PREFIX}${dateKey}`,
        JSON.stringify({ entries })
      );
    } catch (_err) {
      // ignore storage errors
    }
  }

  async function fetchDailyRanking(forceRefresh = false) {
    const dateKey = getJstDateKey();
    const cached = cacheByDate.get(dateKey);
    if (!forceRefresh && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      return {
        dateKey,
        entries: cached.entries.slice(),
        mode: cached.mode,
        fromCache: true,
      };
    }

    if (!isFirebaseConfigured()) {
      const entries = loadLocalEntries(dateKey);
      const result = { dateKey, entries, mode: "local_demo", fetchedAt: Date.now() };
      cacheByDate.set(dateKey, result);
      return { ...result, entries: entries.slice(), fromCache: false };
    }

    try {
      const { db, fsMod } = await ensureFirestore();
      const ref = fsMod.doc(db, COLLECTION_NAME, dateKey);
      const snap = await fsMod.getDoc(ref);
      const entries = snap.exists() ? normalizeEntries(snap.data().entries) : [];
      const result = { dateKey, entries, mode: "firestore", fetchedAt: Date.now() };
      cacheByDate.set(dateKey, result);
      return { ...result, entries: entries.slice(), fromCache: false };
    } catch (_err) {
      return {
        dateKey,
        entries: cached ? cached.entries.slice() : loadLocalEntries(dateKey),
        mode: "offline",
        fromCache: false,
      };
    }
  }

  async function submitDailyRanking({ name, score, title }) {
    const intScore = Math.round(Number(score) || 0);
    if (intScore < MIN_QUALIFY_SCORE || intScore > MAX_TOTAL_SCORE) {
      return {
        ok: false,
        reason: "below_threshold",
        ranked: false,
        rank: -1,
        entries: [],
      };
    }

    const dateKey = getJstDateKey();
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
      const current = loadLocalEntries(dateKey);
      const next = normalizeEntries([...current, newEntry]);
      const rankIdx = next.findIndex((e) => e.playerId === playerId);
      const updatedMine =
        rankIdx >= 0 && next[rankIdx].updatedAt === newEntry.updatedAt;
      if (updatedMine || current.length !== next.length) {
        saveLocalEntries(dateKey, next);
      }
      saveTodayRegistration(dateKey, {
        playerId,
        name: safeName,
        score: Math.max(
          intScore,
          (getTodayRegistration(dateKey) && getTodayRegistration(dateKey).score) || 0
        ),
      });
      const mode = "local_demo";
      cacheByDate.set(dateKey, { dateKey, entries: next, mode, fetchedAt: Date.now() });
      return {
        ok: true,
        ranked: rankIdx >= 0,
        rank: rankIdx >= 0 ? rankIdx + 1 : -1,
        entries: next.slice(),
        dateKey,
        mode,
        playerId,
        name: safeName,
      };
    }

    try {
      const { db, fsMod } = await ensureFirestore();
      const ref = fsMod.doc(db, COLLECTION_NAME, dateKey);
      let rankIdx = -1;
      const finalEntries = await fsMod.runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        const current = snap.exists() ? normalizeEntries(snap.data().entries) : [];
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

      saveTodayRegistration(dateKey, {
        playerId,
        name: safeName,
        score: Math.max(
          intScore,
          (getTodayRegistration(dateKey) && getTodayRegistration(dateKey).score) || 0
        ),
      });

      const mode = "firestore";
      cacheByDate.set(dateKey, { dateKey, entries: finalEntries, mode, fetchedAt: Date.now() });
      return {
        ok: true,
        ranked: rankIdx >= 0,
        rank: rankIdx >= 0 ? rankIdx + 1 : -1,
        entries: finalEntries.slice(),
        dateKey,
        mode,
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
        dateKey,
        mode: "offline",
        playerId,
        name: safeName,
      };
    }
  }

  async function autoUpdateDailyRankingIfHigher({ score, title }) {
    const intScore = Math.round(Number(score) || 0);
    if (intScore < MIN_QUALIFY_SCORE || intScore > MAX_TOTAL_SCORE) {
      return { ok: false, skipped: true, reason: "below_threshold" };
    }
    const dateKey = getJstDateKey();
    const playerId = getPlayerId();
    const prev = getTodayRegistration(dateKey);
    if (!prev || prev.playerId !== playerId) {
      return { ok: false, skipped: true, reason: "not_registered_today" };
    }
    if (intScore <= prev.score) {
      return { ok: true, skipped: true, reason: "not_higher", prev };
    }
    const res = await submitDailyRanking({
      name: prev.name,
      score: intScore,
      title,
    });
    return { ...res, skipped: false, name: prev.name };
  }

  window.IroGuesserRanking = {
    MIN_QUALIFY_SCORE,
    MAX_NAME_WIDTH,
    getJstDateKey,
    getJstCountdown,
    getPlayerId,
    getTodayRegistration,
    getDisplayWidth,
    clampDisplayWidth,
    sanitizePlayerName,
    isFirebaseConfigured,
    fetchDailyRanking,
    submitDailyRanking,
    autoUpdateDailyRankingIfHigher,
  };
})();
