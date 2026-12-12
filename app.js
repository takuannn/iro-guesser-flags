(function () {
  "use strict";

  const TOTAL_ROUNDS = 5;
  const TIME_LIMIT_SEC = 30.0;
  const MAX_ROUND_SCORE = 5000;
  const MAX_TOTAL_SCORE = TOTAL_ROUNDS * MAX_ROUND_SCORE;
  const MAX_TOTAL_TIME_SEC = TOTAL_ROUNDS * TIME_LIMIT_SEC;
  const MAX_HISTORY_ITEMS = 10;
  const RECENT_MAX_BY_DIFF = {
    beginner: 8,
    intermediate: 14,
    advanced: 12,
  };
  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 450;
  const HISTORY_STORAGE_KEY = "iro_guesser_flags_v3_history";
  const RECENT_FLAGS_STORAGE_KEY = "iro_guesser_flags_v2_recent_diff";
  const PLAYER_NAME_STORAGE_KEY = "iro_guesser_flags_player_name";
  const PUBLIC_URL = "https://takuannn.github.io/iro-guesser-flags/";

  // Excel標準10色 ＋ 国旗頻出6色の固定16色パレット（4×4）
  const FIXED_PALETTE = [
    // 1段目（赤・橙系）
    { name: "臙脂", hex: "#800020", rgb: { r: 128, g: 0, b: 32 } },
    { name: "濃い赤", hex: "#C00000", rgb: { r: 192, g: 0, b: 0 } },
    { name: "赤", hex: "#FF0000", rgb: { r: 255, g: 0, b: 0 } },
    { name: "純オレンジ", hex: "#FF6B00", rgb: { r: 255, g: 107, b: 0 } },
    // 2段目（黄・緑系）
    { name: "山吹", hex: "#FFC000", rgb: { r: 255, g: 192, b: 0 } },
    { name: "黄", hex: "#FFFF00", rgb: { r: 255, g: 255, b: 0 } },
    { name: "黄緑", hex: "#92D050", rgb: { r: 146, g: 208, b: 80 } },
    { name: "緑", hex: "#00B050", rgb: { r: 0, g: 176, b: 80 } },
    // 3段目（深緑・青系）
    { name: "深緑", hex: "#006432", rgb: { r: 0, g: 100, b: 50 } },
    { name: "空色", hex: "#6CB4EE", rgb: { r: 108, g: 180, b: 238 } },
    { name: "水色", hex: "#00B0F0", rgb: { r: 0, g: 176, b: 240 } },
    { name: "青", hex: "#0070C0", rgb: { r: 0, g: 112, b: 192 } },
    // 4段目（紺・紫・茶系）
    { name: "ロイヤルブルー", hex: "#0038A8", rgb: { r: 0, g: 56, b: 168 } },
    { name: "濃い青", hex: "#002060", rgb: { r: 0, g: 32, b: 96 } },
    { name: "紫", hex: "#7030A0", rgb: { r: 112, g: 48, b: 160 } },
    { name: "茶", hex: "#8B5A2B", rgb: { r: 139, g: 90, b: 43 } },
  ];

  // OKLab Scoring Configuration (国旗編おすすめ設定・色のみ5,000点満点)
  const SCORE_CONFIG = {
    maxHue: 1750,
    maxChroma: 1750,
    maxLight: 1500,
    hueDeadzone: 4.0,
    hueZero: 75.0,
    chromaDeadzone: 0.06,
    chromaZeroLow: 0.9,
    chromaZeroHigh: 1.5,
    lightDeadzone: 0.015,
    lightZero: 0.30,
    curveExp: 1.15,
    darkHueBonus: 3.0,
    darkChromaFloor: 0.01,
  };

  const {
    FLAGS,
    DIFFICULTY_ORDER,
    loadFlagSvgData,
    countryCodeToEmoji,
    recolorFlagSvg,
    rgbToOklab,
    findValidPin,
    getUniqueCountryPool,
    createFlagGameSession,
  } = window.IroGuesserFlags;

  const Ranking = window.IroGuesserRanking;
  const VALID_POOL = getUniqueCountryPool(FLAGS);
  const FLAG_BY_CODE = new Map(FLAGS.map((f) => [String(f.code).toLowerCase(), f]));

  // DOM Elements
  const appCard = document.querySelector(".app-card");
  const hudProgress = document.getElementById("hud-progress");
  const hudBestVal = document.getElementById("hud-best-val");
  const btnOpenHistory = document.getElementById("btn-open-history");
  const btnOpenRanking = document.getElementById("btn-open-ranking");

  const screenPlay = document.getElementById("screen-play");
  const screenFinal = document.getElementById("screen-final");

  const stageGuess = document.getElementById("stage-guess");
  const stageReveal = document.getElementById("stage-reveal");
  const canvasGray = document.getElementById("canvas-gray");
  const canvasColor = document.getElementById("canvas-color");
  const grayCtx = canvasGray.getContext("2d", { willReadFrequently: true });
  const colorCtx = canvasColor.getContext("2d", { willReadFrequently: true });
  const stageLoading = document.getElementById("stage-loading");
  const pinMarker = document.getElementById("pin-marker");
  const timerWrap = document.getElementById("timer-wrap");
  const timerBarFill = document.getElementById("timer-bar-fill");
  const timerText = document.getElementById("timer-text");

  const fakeFlagImg = document.getElementById("fake-flag-img");
  const fakeFlagCanvas = document.getElementById("fake-flag-canvas");
  const fakeCtx = fakeFlagCanvas.getContext("2d", { willReadFrequently: true });
  const fakePinFallback = document.getElementById("fake-pin-fallback");
  const realFlagImg = document.getElementById("real-flag-img");
  const revealCountryLabel = document.getElementById("reveal-country-label");
  const revealTag = document.getElementById("reveal-tag");

  const previewGuess = document.getElementById("preview-guess");
  const previewBar = document.getElementById("preview-bar");
  const previewReveal = document.getElementById("preview-reveal");
  const roundScoreNum = document.getElementById("round-score-num");
  const badgePerfect = document.getElementById("badge-perfect");
  const badgeTimeup = document.getElementById("badge-timeup");
  const roundFeedback = document.getElementById("round-feedback");
  const chipGuess = document.getElementById("chip-guess");
  const chipGuessVal = document.getElementById("chip-guess-val");
  const chipTarget = document.getElementById("chip-target");
  const chipTargetVal = document.getElementById("chip-target-val");

  const paletteGrid = document.getElementById("palette-grid");
  const btnAction = document.getElementById("btn-action");

  const sliders = {
    r: document.getElementById("slider-r"),
    g: document.getElementById("slider-g"),
    b: document.getElementById("slider-b"),
  };
  const trackBgs = {
    r: document.getElementById("track-bg-r"),
    g: document.getElementById("track-bg-g"),
    b: document.getElementById("track-bg-b"),
  };
  const diffBands = {
    r: document.getElementById("diff-band-r"),
    g: document.getElementById("diff-band-g"),
    b: document.getElementById("diff-band-b"),
  };
  const targetPins = {
    r: document.getElementById("target-pin-r"),
    g: document.getElementById("target-pin-g"),
    b: document.getElementById("target-pin-b"),
  };
  const thumbs = {
    r: document.getElementById("thumb-r"),
    g: document.getElementById("thumb-g"),
    b: document.getElementById("thumb-b"),
  };

  const badgeNewRecord = document.getElementById("badge-new-record");
  const finalTotal = document.getElementById("final-total");
  const finalClearTime = document.getElementById("final-clear-time");
  const finalBarFill = document.getElementById("final-bar-fill");
  const finalRankTitle = document.getElementById("final-rank-title");
  const finalList = document.getElementById("final-list");

  const rankingFormWrap = document.getElementById("ranking-form-wrap");
  const rankingAutoWrap = document.getElementById("ranking-auto-wrap");
  const rankingAutoText = document.getElementById("ranking-auto-text");
  const rankingLockedWrap = document.getElementById("ranking-locked-wrap");
  const rankingLockedText = document.getElementById("ranking-locked-text");
  const rankingEncourageWrap = document.getElementById("ranking-encourage-wrap");
  const rankingEncourageText = document.getElementById("ranking-encourage-text");
  const inputPlayerName = document.getElementById("input-player-name");
  const nameWidthCounter = document.getElementById("name-width-counter");
  const btnSubmitRanking = document.getElementById("btn-submit-ranking");
  const rankingSubmitStatus = document.getElementById("ranking-submit-status");

  const btnShareX = document.getElementById("btn-share-x");
  const btnPlayAgain = document.getElementById("btn-play-again");

  // Modals: History (List + Detail View) & Ranking
  const modalHistory = document.getElementById("modal-history");
  const btnCloseHistory = document.getElementById("btn-close-history");
  const historyList = document.getElementById("history-list");
  const historyDetailView = document.getElementById("history-detail-view");
  const btnHistoryBack = document.getElementById("btn-history-back");
  const historyFakeFlagImg = document.getElementById("history-fake-flag-img");
  const historyFakeFlagCanvas = document.getElementById("history-fake-flag-canvas");
  const historyFakeCtx = historyFakeFlagCanvas.getContext("2d", {
    willReadFrequently: true,
  });
  const historyRealFlagImg = document.getElementById("history-real-flag-img");
  const historyDetailCountry = document.getElementById("history-detail-country");
  const historyDetailTag = document.getElementById("history-detail-tag");
  const historyDetailScore = document.getElementById("history-detail-score");
  const historyDetailPerfect = document.getElementById("history-detail-perfect");
  const historyDetailTimeup = document.getElementById("history-detail-timeup");
  const historyDetailFeedback = document.getElementById("history-detail-feedback");
  const historyChipGuess = document.getElementById("history-chip-guess");
  const historyChipGuessVal = document.getElementById("history-chip-guess-val");
  const historyChipTarget = document.getElementById("history-chip-target");
  const historyChipTargetVal = document.getElementById("history-chip-target-val");

  const historyTrackBgs = {
    r: document.getElementById("history-track-bg-r"),
    g: document.getElementById("history-track-bg-g"),
    b: document.getElementById("history-track-bg-b"),
  };
  const historyDiffBands = {
    r: document.getElementById("history-diff-band-r"),
    g: document.getElementById("history-diff-band-g"),
    b: document.getElementById("history-diff-band-b"),
  };
  const historyTargetPins = {
    r: document.getElementById("history-target-pin-r"),
    g: document.getElementById("history-target-pin-g"),
    b: document.getElementById("history-target-pin-b"),
  };
  const historyThumbs = {
    r: document.getElementById("history-thumb-r"),
    g: document.getElementById("history-thumb-g"),
    b: document.getElementById("history-thumb-b"),
  };

  const modalRanking = document.getElementById("modal-ranking");
  const btnCloseRanking = document.getElementById("btn-close-ranking");
  const rankingCountdown = document.getElementById("ranking-countdown");
  const rankingLockedBanner = document.getElementById("ranking-locked-banner");
  const rankingModeNote = document.getElementById("ranking-mode-note");
  const rankingList = document.getElementById("ranking-list");

  const revealUrlState = { fakeUrl: null, realUrl: null };
  const historyUrlState = { fakeUrl: null, realUrl: null };
  let countdownTimer = null;
  let historyDetailToken = 0;

  function cloneFixedPalette() {
    return FIXED_PALETTE.map((item) => ({
      name: item.name,
      hex: item.hex,
      rgb: { ...item.rgb },
    }));
  }

  const state = {
    phase: "loading", // "loading" | "guessing" | "revealed" | "final"
    roundsPlan: [],
    deck: [],
    roundIndex: 0,
    totalScore: 0,
    history: [],
    usedHues: [],
    paletteItems: cloneFixedPalette(),
    guessRgb: { r: 128, g: 128, b: 128 },
    selectedPaletteIndex: null,
    hasInteracted: false,
    currentFlagData: null,
    roundStartTime: 0,
    timerRafId: null,
    loadToken: 0,
    latestRecord: null,
    rankingSubmittedThisRun: false,
  };

  // --- 0.1s単位タイム丸め・表記ヘルパー ---
  function normalizeClearTimeSec(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return 0;
    return Math.min(MAX_TOTAL_TIME_SEC, Math.max(0, Math.round(num * 10) / 10));
  }

  function formatTimeLabel(val) {
    return `TIME：${normalizeClearTimeSec(val).toFixed(1)} s`;
  }

  // --- Kanji Ruby Helper ---
  function renderRuby(el, segmentsOrText, fallbackKana) {
    if (!el) return;
    el.innerHTML = "";
    if (Array.isArray(segmentsOrText)) {
      for (const seg of segmentsOrText) {
        if (Array.isArray(seg) && seg.length >= 2) {
          const ruby = document.createElement("ruby");
          ruby.appendChild(document.createTextNode(String(seg[0])));
          const rt = document.createElement("rt");
          rt.textContent = String(seg[1]);
          ruby.appendChild(rt);
          el.appendChild(ruby);
        } else {
          el.appendChild(document.createTextNode(String(seg || "")));
        }
      }
      return;
    }
    const text = String(segmentsOrText || "");
    const kana = String(fallbackKana || "");
    if (kana && /[一-龯々ヶ]/.test(text)) {
      const ruby = document.createElement("ruby");
      ruby.appendChild(document.createTextNode(text));
      const rt = document.createElement("rt");
      rt.textContent = kana;
      ruby.appendChild(rt);
      el.appendChild(ruby);
      return;
    }
    el.textContent = text;
  }

  function renderCountryNameRuby(el, item) {
    if (!el) return;
    const code = String((item && item.code) || "").toLowerCase();
    const flagRef = FLAG_BY_CODE.get(code) || item || {};
    if (Array.isArray(flagRef.ruby)) {
      renderRuby(el, flagRef.ruby);
    } else {
      renderRuby(el, (item && item.name) || flagRef.name || "---", flagRef.kana);
    }
  }

  // --- Per-Difficulty Cooldown & 5-Round Session ---
  function emptyRecentMap() {
    return { beginner: [], intermediate: [], advanced: [] };
  }

  function loadRecentByDiff() {
    const out = emptyRecentMap();
    try {
      const raw = window.localStorage.getItem(RECENT_FLAGS_STORAGE_KEY);
      if (!raw) return out;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return out;
      for (const diff of DIFFICULTY_ORDER) {
        const arr = Array.isArray(parsed[diff]) ? parsed[diff] : [];
        const maxLen = RECENT_MAX_BY_DIFF[diff] || 8;
        const seen = new Set();
        for (const item of arr) {
          const cc = String(item || "").toLowerCase();
          if (cc && !seen.has(cc)) {
            seen.add(cc);
            out[diff].push(cc);
            if (out[diff].length >= maxLen) break;
          }
        }
      }
      return out;
    } catch (_err) {
      return emptyRecentMap();
    }
  }

  function saveRecentByDiff(recentMap) {
    const out = emptyRecentMap();
    for (const diff of DIFFICULTY_ORDER) {
      const arr = Array.isArray(recentMap && recentMap[diff]) ? recentMap[diff] : [];
      const maxLen = RECENT_MAX_BY_DIFF[diff] || 8;
      const seen = new Set();
      for (const item of arr) {
        const cc = String(item || "").toLowerCase();
        if (cc && !seen.has(cc)) {
          seen.add(cc);
          out[diff].push(cc);
          if (out[diff].length >= maxLen) break;
        }
      }
    }
    try {
      window.localStorage.setItem(RECENT_FLAGS_STORAGE_KEY, JSON.stringify(out));
    } catch (_err) {
      // ignore storage errors
    }
    return out;
  }

  function recordRecentFlagCode(code, difficulty) {
    const cc = String(code || "").toLowerCase();
    const diff = difficulty || (FLAG_BY_CODE.get(cc) && FLAG_BY_CODE.get(cc).difficulty);
    if (!cc || !DIFFICULTY_ORDER.includes(diff)) return loadRecentByDiff();
    const current = loadRecentByDiff();
    current[diff] = [cc, ...current[diff].filter((c) => c !== cc)];
    return saveRecentByDiff(current);
  }

  function createGameSession(options = {}) {
    const recentByDiff = options.recentByDiff || loadRecentByDiff();
    return createFlagGameSession({
      rng: typeof options.rng === "function" ? options.rng : Math.random,
      pool: Array.isArray(options.pool) ? options.pool : VALID_POOL,
      recentByDiff,
    });
  }

  // --- Recent 10 Games History & Best Score (localStorage) ---
  function loadHistoryStore() {
    const empty = { bestTotal: 0, history: [] };
    try {
      const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      return {
        bestTotal: Number(parsed && parsed.bestTotal) || 0,
        history: Array.isArray(parsed && parsed.history)
          ? parsed.history.slice(0, MAX_HISTORY_ITEMS)
          : [],
      };
    } catch (_err) {
      return empty;
    }
  }

  function saveHistoryStore(store) {
    try {
      window.localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify({
          bestTotal: store.bestTotal,
          history: store.history.slice(0, MAX_HISTORY_ITEMS),
        })
      );
    } catch (_err) {
      // ignore storage errors
    }
  }

  function recordCompletedGame(gameEntry) {
    const store = loadHistoryStore();
    const hasPrior = store.history.length > 0 || store.bestTotal > 0;
    const isNewRecord =
      (!hasPrior && gameEntry.totalScore > 0) ||
      (hasPrior && gameEntry.totalScore > store.bestTotal);
    if (gameEntry.totalScore > store.bestTotal) {
      store.bestTotal = gameEntry.totalScore;
    }
    store.history = [gameEntry, ...store.history].slice(0, MAX_HISTORY_ITEMS);
    saveHistoryStore(store);
    return { isNewRecord, bestTotal: store.bestTotal };
  }

  function loadSavedPlayerName() {
    try {
      return window.localStorage.getItem(PLAYER_NAME_STORAGE_KEY) || "";
    } catch (_err) {
      return "";
    }
  }

  function savePlayerName(name) {
    try {
      window.localStorage.setItem(PLAYER_NAME_STORAGE_KEY, name);
    } catch (_err) {
      // ignore
    }
  }

  // --- Color Utilities & OKLab Scoring ---
  function rgbStr(rgb) {
    return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  }

  function rgbToHex(rgb) {
    const h = (n) =>
      Math.min(255, Math.max(0, Math.round(n)))
        .toString(16)
        .padStart(2, "0")
        .toUpperCase();
    return `#${h(rgb.r)}${h(rgb.g)}${h(rgb.b)}`;
  }

  function hexToRgb(hex) {
    const clean = String(hex || "").trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16),
      };
    }
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
      return {
        r: parseInt(clean[0] + clean[0], 16),
        g: parseInt(clean[1] + clean[1], 16),
        b: parseInt(clean[2] + clean[2], 16),
      };
    }
    return { r: 128, g: 128, b: 128 };
  }

  function normalizeRgb(rawRgb, fallbackHex) {
    if (
      rawRgb &&
      typeof rawRgb.r === "number" &&
      typeof rawRgb.g === "number" &&
      typeof rawRgb.b === "number"
    ) {
      return {
        r: Math.min(255, Math.max(0, Math.round(rawRgb.r))),
        g: Math.min(255, Math.max(0, Math.round(rawRgb.g))),
        b: Math.min(255, Math.max(0, Math.round(rawRgb.b))),
      };
    }
    return hexToRgb(fallbackHex);
  }

  function getContrastTextColor(rgb) {
    const { L } = rgbToOklab(rgb.r, rgb.g, rgb.b);
    return L >= 0.68 ? "#0f172a" : "#ffffff";
  }

  function calculateScore(targetRgb, guessRgb) {
    const t = rgbToOklab(targetRgb.r, targetRgb.g, targetRgb.b);
    const g = rgbToOklab(guessRgb.r, guessRgb.g, guessRgb.b);

    const Ct = Math.hypot(t.a, t.b);
    const Cg = Math.hypot(g.a, g.b);

    if (
      targetRgb.r === guessRgb.r &&
      targetRgb.g === guessRgb.g &&
      targetRgb.b === guessRgb.b
    ) {
      return {
        score: MAX_ROUND_SCORE,
        scoreHue: SCORE_CONFIG.maxHue,
        scoreChroma: SCORE_CONFIG.maxChroma,
        scoreLight: SCORE_CONFIG.maxLight,
        thetaDeg: 0,
        dL: 0,
        chromaDelta: 0,
        targetLab: t,
        guessLab: g,
      };
    }

    const darkFactor = Math.max(0, Math.min(1, (0.35 - t.L) / 0.2));
    const effHueDz =
      SCORE_CONFIG.hueDeadzone + SCORE_CONFIG.darkHueBonus * darkFactor;
    const chromaFloor = 0.04 + SCORE_CONFIG.darkChromaFloor * darkFactor;

    const chromaRatio = Cg / Math.max(Ct, 0.001);
    let thetaDeg = 0;
    if (Ct > 0 && Cg > 0) {
      const cosT = Math.max(
        -1,
        Math.min(1, (t.a * g.a + t.b * g.b) / (Ct * Cg))
      );
      thetaDeg = Math.acos(cosT) * (180 / Math.PI);
    }

    let wc = 1.0;
    if (chromaRatio <= 0.25 || Cg < 0.012) {
      wc = 0;
    } else if (chromaRatio < 0.6) {
      wc = (chromaRatio - 0.25) / 0.35;
    }

    const thetaEff = Math.max(0, thetaDeg - effHueDz);
    const hueSpan = Math.max(1, SCORE_CONFIG.hueZero - effHueDz);
    const sHue =
      wc * Math.max(0, 1 - Math.pow(thetaEff / hueSpan, SCORE_CONFIG.curveExp));

    const r = Math.hypot(t.a - g.a, t.b - g.b) / Math.max(Ct, chromaFloor);
    const rMax = Cg > Ct ? SCORE_CONFIG.chromaZeroHigh : SCORE_CONFIG.chromaZeroLow;
    const rEff = Math.max(0, r - SCORE_CONFIG.chromaDeadzone);
    const chromaSpan = Math.max(0.01, rMax - SCORE_CONFIG.chromaDeadzone);
    const sChroma = Math.max(
      0,
      1 - Math.pow(rEff / chromaSpan, SCORE_CONFIG.curveExp)
    );

    const dL = Math.abs(t.L - g.L);
    const dLEff = Math.max(0, dL - SCORE_CONFIG.lightDeadzone);
    const lightSpan = Math.max(0.01, SCORE_CONFIG.lightZero - SCORE_CONFIG.lightDeadzone);
    const sLight = Math.max(
      0,
      1 - Math.pow(dLEff / lightSpan, SCORE_CONFIG.curveExp)
    );

    const scoreHue = Math.round(SCORE_CONFIG.maxHue * sHue);
    const scoreChroma = Math.round(SCORE_CONFIG.maxChroma * sChroma);
    const scoreLight = Math.round(SCORE_CONFIG.maxLight * sLight);

    return {
      score: scoreHue + scoreChroma + scoreLight,
      scoreHue,
      scoreChroma,
      scoreLight,
      thetaDeg,
      dL,
      chromaDelta: Cg - Ct,
      targetLab: t,
      guessLab: g,
    };
  }

  function buildRoundFeedback(res) {
    if (res.isUnselectedTimeout) return "時間切れ（未選択）";
    if (res.score === MAX_ROUND_SCORE) return "完璧！完全に覚えてる！";
    if (res.score >= 4750) return "ほぼ完璧！この国旗の色を熟知してますね";

    const dSignedL = res.guessLab.L - res.targetLab.L;
    if (res.scoreHue >= 1450) {
      if (Math.abs(dSignedL) >= 0.055) {
        return dSignedL > 0
          ? "惜しい！この国の色はもうちょっと暗め"
          : "惜しい！この国の色はもうちょっと明るめ";
      }
      if (res.chromaDelta >= 0.03) return "惜しい！本物はもう少し落ち着いた色";
      if (res.chromaDelta <= -0.03) return "惜しい！本物はもう少し鮮やかな色";
      return "かなり近い！あとほんの一歩です";
    }

    if (res.thetaDeg > 35) return "この国の色とはちょっと違う色味かも";
    if (res.chromaDelta >= 0.045) return "イメージより少し落ち着いた色でした";
    if (Math.abs(dSignedL) >= 0.06) {
      return dSignedL > 0
        ? "雰囲気は◎！本物はもうちょっと濃い色"
        : "雰囲気は◎！本物はもうちょっと明るい色";
    }
    return "いい線！細かな濃淡を微調整しよう";
  }

  // 25,000点満点基準のシリーズ共通6段階称号（3,000点刻み）
  function getRankInfo(totalScore) {
    if (totalScore >= 24000) {
      return { title: "伝説のIro-Master", next: null };
    }
    if (totalScore >= 21000) {
      return {
        title: "特級Iro-Guesser",
        next: { title: "伝説のIro-Master", min: 24000 },
      };
    }
    if (totalScore >= 18000) {
      return {
        title: "熟練の色探究者",
        next: { title: "特級Iro-Guesser", min: 21000 },
      };
    }
    if (totalScore >= 15000) {
      return {
        title: "エリート色戦士",
        next: { title: "熟練の色探究者", min: 18000 },
      };
    }
    if (totalScore >= 12000) {
      return {
        title: "駆け出し色マニア",
        next: { title: "エリート色戦士", min: 15000 },
      };
    }
    return {
      title: "期待のルーキー",
      next: { title: "駆け出し色マニア", min: 12000 },
    };
  }

  // --- 30秒カウントダウンタイマー ---
  function stopRoundTimer() {
    if (state.timerRafId !== null) {
      cancelAnimationFrame(state.timerRafId);
      state.timerRafId = null;
    }
  }

  function renderTimerUi(remainingSec) {
    if (!timerWrap || !timerBarFill || !timerText) return;
    const safeRem = Math.max(0, Math.min(TIME_LIMIT_SEC, remainingSec));
    const pct = Math.max(0, Math.min(100, (safeRem / TIME_LIMIT_SEC) * 100));
    timerBarFill.style.width = `${pct}%`;
    timerText.textContent = `${safeRem.toFixed(1)}s`;
    timerWrap.classList.toggle("is-warning", safeRem <= 5.0);
  }

  function startRoundTimer() {
    stopRoundTimer();
    state.roundStartTime = performance.now();
    renderTimerUi(TIME_LIMIT_SEC);

    const tick = () => {
      if (state.phase !== "guessing") return;
      const elapsedSec = Math.max(
        0,
        (performance.now() - state.roundStartTime) / 1000
      );
      if (elapsedSec >= TIME_LIMIT_SEC) {
        renderTimerUi(0);
        submitCurrentGuess({ elapsedSec: TIME_LIMIT_SEC, timedOut: true });
        return;
      }
      renderTimerUi(TIME_LIMIT_SEC - elapsedSec);
      state.timerRafId = requestAnimationFrame(tick);
    };

    state.timerRafId = requestAnimationFrame(tick);
  }

  // --- SVG Sizing & Aspect-Ratio Preservation ---
  function getSvgIntrinsicSize(img, svgText) {
    const text = String(svgText || "");
    const svgTagMatch = text.match(/<svg[^>]*>/i);
    if (svgTagMatch) {
      const tag = svgTagMatch[0];
      const vbMatch = tag.match(/viewBox\s*=\s*["']([^"']+)["']/i);
      if (vbMatch) {
        const parts = vbMatch[1].trim().split(/[\s,]+/).map(Number);
        if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
          return { w: parts[2], h: parts[3] };
        }
      }
      const wMatch = tag.match(/\bwidth\s*=\s*["']([0-9.]+)(?:px)?["']/i);
      const hMatch = tag.match(/\bheight\s*=\s*["']([0-9.]+)(?:px)?["']/i);
      if (wMatch && hMatch) {
        const nw = Number(wMatch[1]);
        const nh = Number(hMatch[1]);
        if (nw > 0 && nh > 0) {
          return { w: nw, h: nh };
        }
      }
    }

    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      return { w: img.naturalWidth, h: img.naturalHeight };
    }
    return { w: 640, h: 480 };
  }

  function fitCanvasSize(natW, natH, maxW = CANVAS_WIDTH, maxH = CANVAS_HEIGHT) {
    const safeW = natW > 0 ? natW : 640;
    const safeH = natH > 0 ? natH : 480;
    const scale = Math.min(maxW / safeW, maxH / safeH);
    return {
      w: Math.max(120, Math.round(safeW * scale)),
      h: Math.max(120, Math.round(safeH * scale)),
    };
  }

  function ensureSvgMeet(svgText) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(svgText || ""), "image/svg+xml");
    const svgRoot = doc.documentElement;
    if (!svgRoot || svgRoot.tagName.toLowerCase() !== "svg") {
      return String(svgText || "");
    }
    svgRoot.setAttribute("preserveAspectRatio", "xMidYMid meet");
    return new XMLSerializer().serializeToString(svgRoot);
  }

  // --- Shared Reveal Comparison & Visual RGB Bar Helpers ---
  function clearBlobUrlPair(urlState) {
    if (urlState.fakeUrl) {
      URL.revokeObjectURL(urlState.fakeUrl);
      urlState.fakeUrl = null;
    }
    if (urlState.realUrl) {
      URL.revokeObjectURL(urlState.realUrl);
      urlState.realUrl = null;
    }
  }

  function setCanvasPixelFallback(targetCanvas, targetCtx, colorImage, targetRgb, guessRgb) {
    const w = colorImage.width;
    const h = colorImage.height;
    targetCanvas.width = w;
    targetCanvas.height = h;
    targetCanvas.style.aspectRatio = `${w} / ${h}`;

    const src = colorImage.data;
    const out = targetCtx.createImageData(w, h);
    const dst = out.data;
    let replacedPixels = 0;

    for (let i = 0; i < src.length; i += 4) {
      const r = src[i];
      const g = src[i + 1];
      const b = src[i + 2];
      const a = src[i + 3];
      const d = Math.hypot(r - targetRgb.r, g - targetRgb.g, b - targetRgb.b);
      if (a > 128 && d <= 28) {
        dst[i] = guessRgb.r;
        dst[i + 1] = guessRgb.g;
        dst[i + 2] = guessRgb.b;
        dst[i + 3] = a;
        replacedPixels++;
      } else {
        dst[i] = r;
        dst[i + 1] = g;
        dst[i + 2] = b;
        dst[i + 3] = a;
      }
    }

    targetCtx.putImageData(out, 0, 0);
    return replacedPixels;
  }

  function renderCompareFlagPair({
    svgText,
    colorImage,
    natSize,
    targetRgb,
    guessRgb,
    isUnselected,
    pin,
    fakeImgEl,
    fakeCanvasEl,
    fakeCtxEl,
    realImgEl,
    pinFallbackEl,
    urlState,
  }) {
    clearBlobUrlPair(urlState);
    if (pinFallbackEl) pinFallbackEl.classList.add("hidden");

    const fit = fitCanvasSize(natSize.w, natSize.h, CANVAS_WIDTH, CANVAS_HEIGHT);
    const arNum = String(fit.w / fit.h);
    if (realImgEl.parentElement) {
      realImgEl.parentElement.style.setProperty("--flag-ar-num", arNum);
    }
    if (fakeImgEl.parentElement) {
      fakeImgEl.parentElement.style.setProperty("--flag-ar-num", arNum);
    }
    realImgEl.width = fit.w;
    realImgEl.height = fit.h;
    fakeImgEl.width = fit.w;
    fakeImgEl.height = fit.h;

    const realSvg = ensureSvgMeet(svgText);
    const realBlob = new Blob([realSvg], {
      type: "image/svg+xml;charset=utf-8",
    });
    urlState.realUrl = URL.createObjectURL(realBlob);
    realImgEl.src = urlState.realUrl;

    if (isUnselected) {
      fakeImgEl.classList.add("hidden");
      fakeCanvasEl.classList.remove("hidden");
      if (colorImage) {
        fakeCanvasEl.width = colorImage.width;
        fakeCanvasEl.height = colorImage.height;
        fakeCanvasEl.style.aspectRatio = `${colorImage.width} / ${colorImage.height}`;
        const src = colorImage.data;
        const out = fakeCtxEl.createImageData(colorImage.width, colorImage.height);
        const dst = out.data;
        for (let i = 0; i < src.length; i += 4) {
          const lum = Math.round(0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]);
          dst[i] = lum;
          dst[i + 1] = lum;
          dst[i + 2] = lum;
          dst[i + 3] = src[i + 3];
        }
        fakeCtxEl.putImageData(out, 0, 0);
      }
      return;
    }

    const recolored = recolorFlagSvg(svgText, targetRgb, guessRgb);
    if (recolored.replacedCount > 0) {
      fakeCanvasEl.classList.add("hidden");
      fakeImgEl.classList.remove("hidden");
      const fakeSvg = ensureSvgMeet(recolored.svgText);
      const fakeBlob = new Blob([fakeSvg], {
        type: "image/svg+xml;charset=utf-8",
      });
      urlState.fakeUrl = URL.createObjectURL(fakeBlob);
      fakeImgEl.src = urlState.fakeUrl;
    } else if (colorImage) {
      fakeImgEl.classList.add("hidden");
      fakeCanvasEl.classList.remove("hidden");
      const replacedPx = setCanvasPixelFallback(
        fakeCanvasEl,
        fakeCtxEl,
        colorImage,
        targetRgb,
        guessRgb
      );
      if (
        pinFallbackEl &&
        pin &&
        replacedPx < colorImage.width * colorImage.height * 0.005
      ) {
        pinFallbackEl.style.left = `${pin.x * 100}%`;
        pinFallbackEl.style.top = `${pin.y * 100}%`;
        pinFallbackEl.style.backgroundColor = rgbStr(guessRgb);
        pinFallbackEl.classList.remove("hidden");
      }
    }
  }

  function renderVisualRgbBars({
    guessRgb,
    targetRgb,
    isUnselected,
    trackBgsMap,
    diffBandsMap,
    targetPinsMap,
    thumbsMap,
    slidersMap,
  }) {
    const safeGuess = guessRgb || { r: 128, g: 128, b: 128 };
    const { r, g, b } = safeGuess;
    trackBgsMap.r.style.background = `linear-gradient(to right, rgb(0, ${g}, ${b}), rgb(255, ${g}, ${b}))`;
    trackBgsMap.g.style.background = `linear-gradient(to right, rgb(${r}, 0, ${b}), rgb(${r}, 255, ${b}))`;
    trackBgsMap.b.style.background = `linear-gradient(to right, rgb(${r}, ${g}, 0), rgb(${r}, ${g}, 255))`;

    for (const ch of ["r", "g", "b"]) {
      const gVal = safeGuess[ch];
      const tVal = targetRgb[ch];
      thumbsMap[ch].classList.toggle("hidden", Boolean(isUnselected));
      thumbsMap[ch].style.left = `calc(8px + (100% - 16px) * ${gVal / 255})`;
      if (slidersMap && slidersMap[ch]) {
        slidersMap[ch].value = String(gVal);
        slidersMap[ch].disabled = true;
      }
      targetPinsMap[ch].style.left = `calc(8px + (100% - 16px) * ${tVal / 255})`;
      targetPinsMap[ch].classList.remove("hidden");

      const lo = Math.min(gVal, tVal) / 255;
      const hi = Math.max(gVal, tVal) / 255;
      if (isUnselected || lo === hi) {
        diffBandsMap[ch].classList.add("hidden");
      } else {
        diffBandsMap[ch].style.left = `calc(8px + (100% - 16px) * ${lo})`;
        diffBandsMap[ch].style.width = `calc((100% - 16px) * ${hi - lo})`;
        diffBandsMap[ch].classList.remove("hidden");
      }
    }
  }

  // --- UI Synchronization ---
  function renderPaletteButtons(items = state.paletteItems) {
    paletteGrid.innerHTML = "";
    items.forEach((entry, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-btn";
      btn.style.backgroundColor = entry.hex;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.setAttribute(
        "aria-label",
        entry.name ? `${entry.name} (${entry.hex})` : `候補色 ${idx + 1}`
      );
      btn.addEventListener("click", () => {
        if (state.phase !== "guessing") return;
        selectPaletteColor(idx);
      });
      paletteGrid.appendChild(btn);
    });
  }

  function syncPaletteHighlight() {
    Array.from(paletteGrid.children).forEach((el, idx) => {
      const sel = state.selectedPaletteIndex === idx;
      el.classList.toggle("is-selected", sel);
      el.setAttribute("aria-checked", String(sel));
    });
  }

  function updateSlidersAndPreview() {
    const { r, g, b } = state.guessRgb;

    trackBgs.r.style.background = `linear-gradient(to right, rgb(0, ${g}, ${b}), rgb(255, ${g}, ${b}))`;
    trackBgs.g.style.background = `linear-gradient(to right, rgb(${r}, 0, ${b}), rgb(${r}, 255, ${b}))`;
    trackBgs.b.style.background = `linear-gradient(to right, rgb(${r}, ${g}, 0), rgb(${r}, ${g}, 255))`;

    const channels = { r, g, b };
    for (const ch of ["r", "g", "b"]) {
      const val = channels[ch];
      sliders[ch].value = String(val);
      thumbs[ch].classList.remove("hidden");
      thumbs[ch].style.left = `calc(8px + (100% - 16px) * ${val / 255})`;
    }

    previewBar.style.backgroundColor = state.hasInteracted
      ? rgbStr(state.guessRgb)
      : "#e2e8f0";
  }

  function markInteracted() {
    state.hasInteracted = true;
    btnAction.textContent = "決定";
    btnAction.disabled = false;
  }

  function selectPaletteColor(idx) {
    const item = state.paletteItems[idx];
    if (!item) return;
    state.selectedPaletteIndex = idx;
    state.guessRgb = { ...item.rgb };
    markInteracted();
    syncPaletteHighlight();
    updateSlidersAndPreview();
  }

  function onSliderInput(ch, rawVal) {
    if (state.phase !== "guessing") return;
    const v = Math.min(255, Math.max(0, Number(rawVal) || 0));
    state.guessRgb[ch] = v;
    markInteracted();

    const exactMatch = state.paletteItems.findIndex(
      (p) =>
        p.rgb.r === state.guessRgb.r &&
        p.rgb.g === state.guessRgb.g &&
        p.rgb.b === state.guessRgb.b
    );
    state.selectedPaletteIndex = exactMatch >= 0 ? exactMatch : null;

    syncPaletteHighlight();
    updateSlidersAndPreview();
  }

  function updateHeader() {
    if (state.phase === "final") {
      hudProgress.classList.add("hidden");
    } else {
      hudProgress.classList.remove("hidden");
      const dots = hudProgress.querySelectorAll(".progress-dot");
      dots.forEach((dot, idx) => {
        dot.classList.toggle("is-done", idx < state.roundIndex);
        dot.classList.toggle("is-active", idx === state.roundIndex);
      });
    }

    const store = loadHistoryStore();
    const hasPlayed = store.history.length > 0 || store.bestTotal > 0;
    hudBestVal.textContent = hasPlayed
      ? store.bestTotal.toLocaleString()
      : "---";
  }

  function toGrayscaleCanvas(colorImage, w, h) {
    const grayImage = grayCtx.createImageData(w, h);
    const src = colorImage.data;
    const dst = grayImage.data;
    for (let i = 0; i < src.length; i += 4) {
      const lum = Math.round(
        0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]
      );
      dst[i] = lum;
      dst[i + 1] = lum;
      dst[i + 2] = lum;
      dst[i + 3] = src[i + 3];
    }
    grayCtx.putImageData(grayImage, 0, 0);
  }

  function resetToGuessingView() {
    if (appCard) appCard.classList.remove("is-final");
    screenFinal.classList.add("hidden");
    screenPlay.classList.remove("hidden", "is-revealed");
    screenPlay.classList.add("is-guessing");

    stageReveal.classList.add("hidden");
    stageGuess.classList.remove("hidden");

    previewReveal.classList.add("hidden");
    previewGuess.classList.remove("hidden");
    if (badgeTimeup) badgeTimeup.classList.add("hidden");

    paletteGrid.classList.remove("is-locked");
    for (const ch of ["r", "g", "b"]) {
      sliders[ch].disabled = false;
      diffBands[ch].classList.add("hidden");
      targetPins[ch].classList.add("hidden");
    }

    state.paletteItems = cloneFixedPalette();
    renderPaletteButtons(state.paletteItems);

    state.selectedPaletteIndex = null;
    state.hasInteracted = false;
    state.guessRgb = { r: 128, g: 128, b: 128 };
    syncPaletteHighlight();
    updateSlidersAndPreview();
    renderTimerUi(TIME_LIMIT_SEC);

    btnAction.textContent = "色を選択してください";
    btnAction.disabled = true;
  }

  function prefetchNext() {
    const nextIdx = state.roundIndex + 1;
    if (nextIdx >= state.roundsPlan.length) return;
    loadFlagSvgData(state.roundsPlan[nextIdx].flag.code).catch(() => {});
  }

  async function startRound() {
    stopRoundTimer();
    const token = ++state.loadToken;
    state.phase = "loading";
    updateHeader();
    resetToGuessingView();

    pinMarker.classList.add("hidden");
    stageLoading.classList.remove("hidden");
    grayCtx.clearRect(0, 0, canvasGray.width, canvasGray.height);
    colorCtx.clearRect(0, 0, canvasColor.width, canvasColor.height);

    const entry = state.roundsPlan[state.roundIndex];
    if (!entry || !entry.flag) return;
    const flag = entry.flag;

    try {
      const { img, svgText } = await loadFlagSvgData(flag.code);
      if (token !== state.loadToken) return;

      const natSize = getSvgIntrinsicSize(img, svgText);
      const { w, h } = fitCanvasSize(natSize.w, natSize.h, CANVAS_WIDTH, CANVAS_HEIGHT);
      canvasColor.width = w;
      canvasColor.height = h;
      canvasGray.width = w;
      canvasGray.height = h;
      canvasGray.style.aspectRatio = `${w} / ${h}`;
      canvasColor.style.aspectRatio = `${w} / ${h}`;

      colorCtx.clearRect(0, 0, w, h);
      colorCtx.drawImage(img, 0, 0, w, h);
      const colorImage = colorCtx.getImageData(0, 0, w, h);

      const excludedHues = state.usedHues.slice(0, state.roundIndex);
      const preferredHue = entry.pinColor ? entry.pinColor.hue : null;
      const preferredRgb = entry.pinColor ? entry.pinColor.rgb : null;
      const pin = findValidPin(
        colorImage,
        w,
        h,
        preferredHue,
        Math.random,
        excludedHues,
        preferredRgb
      );

      if (!pin) {
        throw new Error(`No valid chromatic pin found for ${flag.code}`);
      }

      state.usedHues[state.roundIndex] = pin.hue;

      // 常にExcel標準10色＋汎用6色の固定16色パレットを使用
      const fixedPalette = cloneFixedPalette();
      state.paletteItems = fixedPalette;
      renderPaletteButtons(fixedPalette);

      toGrayscaleCanvas(colorImage, w, h);
      pinMarker.style.left = `${pin.x * 100}%`;
      pinMarker.style.top = `${pin.y * 100}%`;
      pinMarker.classList.remove("hidden");
      stageLoading.classList.add("hidden");

      recordRecentFlagCode(flag.code, flag.difficulty);

      state.currentFlagData = {
        flag,
        svgText,
        natSize,
        colorImage,
        pin,
      };
      state.phase = "guessing";
      startRoundTimer();
      prefetchNext();
    } catch (_err) {
      if (token !== state.loadToken) return;
      stageLoading.textContent =
        "国旗の読み込みに失敗しました。再読み込みしてください。";
    }
  }

  function submitCurrentGuess(options = {}) {
    if (state.phase !== "guessing" || !state.currentFlagData) return;

    const timedOut = Boolean(options.timedOut);
    const isUnselectedTimeout = timedOut && !state.hasInteracted;
    if (!state.hasInteracted && !timedOut) return;

    stopRoundTimer();
    state.phase = "revealed";

    const { flag, pin, svgText, natSize, colorImage } = state.currentFlagData;
    const targetRgb = { ...pin.rgb };
    const guessRgb = isUnselectedTimeout ? null : { ...state.guessRgb };

    const rawElapsedSec = timedOut
      ? TIME_LIMIT_SEC
      : typeof options.elapsedSec === "number" && Number.isFinite(options.elapsedSec)
        ? Math.min(TIME_LIMIT_SEC, Math.max(0, Math.round(options.elapsedSec * 10) / 10))
        : state.roundStartTime > 0
          ? Math.min(
              TIME_LIMIT_SEC,
              Math.max(0, Math.round(((performance.now() - state.roundStartTime) / 1000) * 10) / 10)
            )
          : 0;

    const res = isUnselectedTimeout
      ? { score: 0, isUnselectedTimeout: true }
      : calculateScore(targetRgb, guessRgb);
    const feedback = buildRoundFeedback(res);

    state.totalScore += res.score;
    state.history.push({
      code: flag.code,
      name: flag.name,
      kana: flag.kana,
      ruby: flag.ruby,
      difficulty: flag.difficulty,
      guessRgb,
      targetRgb,
      guessHex: guessRgb ? rgbToHex(guessRgb) : null,
      targetHex: rgbToHex(targetRgb),
      score: res.score,
      feedback,
      elapsedSec: rawElapsedSec,
      rawElapsedSec,
      isUnselectedTimeout,
    });

    screenPlay.classList.remove("is-guessing");
    screenPlay.classList.add("is-revealed");

    stageGuess.classList.add("hidden");
    stageReveal.classList.remove("hidden");
    renderCountryNameRuby(revealCountryLabel, flag);
    revealTag.textContent = isUnselectedTimeout
      ? "TIME UP"
      : res.score === MAX_ROUND_SCORE
        ? "PERFECT!"
        : "答え合わせ";
    renderCompareFlagPair({
      svgText,
      colorImage,
      natSize,
      targetRgb,
      guessRgb,
      isUnselected: isUnselectedTimeout,
      pin,
      fakeImgEl: fakeFlagImg,
      fakeCanvasEl: fakeFlagCanvas,
      fakeCtxEl: fakeCtx,
      realImgEl: realFlagImg,
      pinFallbackEl: fakePinFallback,
      urlState: revealUrlState,
    });

    previewGuess.classList.add("hidden");
    previewReveal.classList.remove("hidden");
    roundScoreNum.textContent = res.score.toLocaleString();
    badgePerfect.classList.toggle("hidden", res.score !== MAX_ROUND_SCORE);
    if (badgeTimeup) {
      badgeTimeup.classList.toggle("hidden", !isUnselectedTimeout);
    }
    roundFeedback.textContent = feedback;

    if (guessRgb) {
      chipGuess.style.backgroundColor = rgbStr(guessRgb);
      chipGuess.style.color = getContrastTextColor(guessRgb);
      chipGuessVal.textContent = rgbToHex(guessRgb);
    } else {
      chipGuess.style.backgroundColor = "#e2e8f0";
      chipGuess.style.color = "#475569";
      chipGuessVal.textContent = "未選択";
    }

    chipTarget.style.backgroundColor = rgbStr(targetRgb);
    chipTarget.style.color = getContrastTextColor(targetRgb);
    chipTargetVal.textContent = rgbToHex(targetRgb);

    paletteGrid.classList.add("is-locked");
    renderVisualRgbBars({
      guessRgb,
      targetRgb,
      isUnselected: isUnselectedTimeout,
      trackBgsMap: trackBgs,
      diffBandsMap: diffBands,
      targetPinsMap: targetPins,
      thumbsMap: thumbs,
      slidersMap: sliders,
    });

    btnAction.textContent =
      state.roundIndex + 1 < TOTAL_ROUNDS ? "次へ" : "最終結果";
    btnAction.disabled = false;
  }

  // --- Final Result & SNS Share ---
  function scoreToEmojiBlocks(score) {
    let greens = 0;
    if (score >= 4800) greens = 5;
    else if (score >= 3800) greens = 4;
    else if (score >= 2600) greens = 3;
    else if (score >= 1400) greens = 2;
    else if (score >= 500) greens = 1;
    return "🟩".repeat(greens) + "⬜".repeat(5 - greens);
  }

  function getSharePublicUrl() {
    if (
      typeof window !== "undefined" &&
      window.location &&
      /^https:/i.test(window.location.protocol)
    ) {
      return `${window.location.origin}${window.location.pathname}`;
    }
    return PUBLIC_URL;
  }

  function buildShareText(record) {
    const lines = [
      "Iro-Guesser -国旗編-",
      `🏆 ${record.totalScore.toLocaleString()} / ${MAX_TOTAL_SCORE.toLocaleString()} pt【${record.rankTitle}】`,
    ];

    for (const item of record.rounds) {
      const emoji = countryCodeToEmoji(item.code);
      const blocks = scoreToEmojiBlocks(item.score);
      const scoreLabel =
        item.score === MAX_ROUND_SCORE
          ? `${item.score.toLocaleString()} PERFECT!`
          : item.score.toLocaleString();
      lines.push(`${emoji} ${blocks} (${scoreLabel})`);
    }

    lines.push("#IroGuesser");
    lines.push(getSharePublicUrl());
    return lines.join("\n");
  }

  function updateNameWidthCounter() {
    const raw = inputPlayerName.value;
    const clamped = Ranking.clampDisplayWidth(raw, Ranking.MAX_NAME_WIDTH);
    if (clamped !== raw) {
      inputPlayerName.value = clamped;
    }
    const w = Ranking.getDisplayWidth(clamped);
    nameWidthCounter.textContent = `${w}/${Ranking.MAX_NAME_WIDTH}`;
  }

  function hideAllFinalRankingWraps() {
    rankingFormWrap.classList.add("hidden");
    rankingAutoWrap.classList.add("hidden");
    rankingLockedWrap.classList.add("hidden");
    rankingEncourageWrap.classList.add("hidden");
  }

  function applyFinalRankingLockedState() {
    hideAllFinalRankingWraps();
    rankingLockedText.textContent = Ranking.LOCKED_MESSAGE;
    rankingLockedWrap.classList.remove("hidden");
  }

  async function renderFinalScreen(record, isNewRecord) {
    stopRoundTimer();
    state.phase = "final";
    state.latestRecord = record;
    state.rankingSubmittedThisRun = false;
    updateHeader();

    if (appCard) appCard.classList.add("is-final");
    screenPlay.classList.add("hidden");
    screenFinal.classList.remove("hidden");

    const clearTime = normalizeClearTimeSec(record.clearTime);

    badgeNewRecord.classList.toggle("hidden", !isNewRecord);
    finalTotal.textContent = record.totalScore.toLocaleString();
    if (finalClearTime) {
      finalClearTime.textContent = formatTimeLabel(clearTime);
    }
    const pct = Math.min(100, (record.totalScore / MAX_TOTAL_SCORE) * 100);
    finalBarFill.style.width = `${pct}%`;

    finalRankTitle.textContent = record.rankTitle;

    finalList.innerHTML = "";
    for (const item of record.rounds) {
      const row = document.createElement("div");
      row.className = "final-row";

      const country = document.createElement("div");
      country.className = "final-row-country";
      const flagImg = document.createElement("img");
      flagImg.className = "final-flag-svg";
      flagImg.src = `assets/flags/${item.code}.svg`;
      flagImg.alt = item.name;
      const nameEl = document.createElement("span");
      nameEl.className = "final-country-name";
      renderCountryNameRuby(nameEl, item);
      country.append(flagImg, nameEl);

      const joined = document.createElement("div");
      joined.className = "final-mini-joined";
      const gHalf = document.createElement("div");
      if (item.guessHex) {
        gHalf.style.backgroundColor = item.guessHex;
      } else {
        gHalf.className = "final-mini-unselected";
      }
      const tHalf = document.createElement("div");
      tHalf.style.backgroundColor = item.targetHex;
      joined.append(gHalf, tHalf);

      const scoreEl = document.createElement("span");
      scoreEl.className = "final-row-score";
      scoreEl.textContent = `${item.score.toLocaleString()} pt`;

      row.append(country, joined, scoreEl);
      finalList.appendChild(row);
    }

    const shareText = buildShareText(record);
    btnShareX.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      shareText
    )}`;
    btnShareX.dataset.shareText = shareText;

    // ウィークリー世界ランキング状態判定
    hideAllFinalRankingWraps();

    if (Ranking.getWeeklyLock()) {
      applyFinalRankingLockedState();
      return;
    }

    if (record.totalScore < Ranking.MIN_QUALIFY_SCORE) {
      rankingEncourageWrap.classList.remove("hidden");
      const needed = Ranking.MIN_QUALIFY_SCORE - record.totalScore;
      rankingEncourageText.textContent = `あと ${needed.toLocaleString()} pt で昇格＆世界ランク挑戦権！`;
      return;
    }

    const weekReg = Ranking.getWeeklyRegistration();
    const myPlayerId = Ranking.getPlayerId();
    if (!weekReg || weekReg.playerId !== myPlayerId) {
      rankingFormWrap.classList.remove("hidden");
      rankingSubmitStatus.classList.add("hidden");
      btnSubmitRanking.disabled = false;
      btnSubmitRanking.textContent = "世界ランクに登録";
      inputPlayerName.disabled = false;
      inputPlayerName.value = Ranking.clampDisplayWidth(
        loadSavedPlayerName(),
        Ranking.MAX_NAME_WIDTH
      );
      updateNameWidthCounter();
      return;
    }

    rankingAutoWrap.classList.remove("hidden");
    const isBetter = Ranking.isBetterRecord(
      record.totalScore,
      clearTime,
      weekReg.score,
      weekReg.clearTime
    );
    if (isBetter) {
      rankingAutoText.textContent = "今週の世界ランキングを更新中...";
      const res = await Ranking.autoUpdateWeeklyRankingIfHigher({
        score: record.totalScore,
        clearTime,
        title: record.rankTitle,
      });
      if (res.locked || res.reason === "week_locked") {
        applyFinalRankingLockedState();
        return;
      }
      if (res.ok && !res.skipped) {
        rankingAutoText.textContent = `今週の世界ランキングを更新しました！（登録名：${res.name}）`;
      } else {
        rankingAutoText.textContent =
          "通信エラーのため記録更新を送信できませんでした。";
      }
    } else {
      const regTime =
        typeof weekReg.clearTime === "number"
          ? ` · ${formatTimeLabel(weekReg.clearTime)}`
          : "";
      rankingAutoText.textContent = `今週の世界ランキング登録済み（登録名：${weekReg.name} ／ 最高 ${weekReg.score.toLocaleString()} pt${regTime}）`;
    }
  }

  function finishGame() {
    const rank = getRankInfo(state.totalScore);
    const rounds = state.history.map((item) => ({
      code: item.code,
      name: item.name,
      kana: item.kana,
      ruby: item.ruby,
      guessRgb: item.guessRgb ? { ...item.guessRgb } : null,
      targetRgb: { ...item.targetRgb },
      guessHex: item.guessHex,
      targetHex: item.targetHex,
      score: item.score,
      feedback: item.feedback,
      elapsedSec: item.elapsedSec,
      rawElapsedSec: item.rawElapsedSec,
      isUnselectedTimeout: Boolean(item.isUnselectedTimeout),
    }));
    const totalRawSec = rounds.reduce(
      (sum, r) => sum + normalizeClearTimeSec(r.rawElapsedSec ?? r.elapsedSec),
      0
    );
    const clearTime = normalizeClearTimeSec(totalRawSec);
    const gameEntry = {
      playedAt: Date.now(),
      totalScore: state.totalScore,
      clearTime,
      rankTitle: rank.title,
      rounds,
    };
    const { isNewRecord } = recordCompletedGame(gameEntry);
    renderFinalScreen(
      {
        ...gameEntry,
        nextRank: rank.next,
      },
      isNewRecord
    );
  }

  function startNewGame() {
    stopRoundTimer();
    state.roundIndex = 0;
    state.totalScore = 0;
    state.history = [];
    state.usedHues = [];
    state.latestRecord = null;
    state.paletteItems = cloneFixedPalette();
    renderPaletteButtons(state.paletteItems);
    const session = createGameSession();
    state.roundsPlan = session.rounds;
    state.deck = session.rounds.map((r) => ({ flag: r.flag, pinColor: r.pinColor }));
    startRound();
  }

  // --- Modals: 直近10ゲーム履歴（一覧＆詳細） & ウィークリー世界ランク ---
  function formatPlayedAt(ts) {
    const d = new Date(ts);
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${mm}/${dd} ${hh}:${mi}`;
  }

  function resolveHistoryRound(rawRound) {
    const code = String(rawRound.code || "").toLowerCase();
    const flagRef = FLAG_BY_CODE.get(code);
    const isUnselectedTimeout =
      Boolean(rawRound.isUnselectedTimeout) || !rawRound.guessHex;
    const guessRgb = isUnselectedTimeout
      ? null
      : normalizeRgb(rawRound.guessRgb, rawRound.guessHex);
    const targetRgb = normalizeRgb(rawRound.targetRgb, rawRound.targetHex);
    const guessHex = isUnselectedTimeout
      ? null
      : rawRound.guessHex || rgbToHex(guessRgb);
    const targetHex = rawRound.targetHex || rgbToHex(targetRgb);
    const computed = isUnselectedTimeout
      ? { score: 0, isUnselectedTimeout: true }
      : calculateScore(targetRgb, guessRgb);
    const score =
      typeof rawRound.score === "number" && Number.isFinite(rawRound.score)
        ? Math.round(rawRound.score)
        : computed.score;
    const rawFeedback =
      typeof rawRound.feedback === "string" && rawRound.feedback.trim().length > 0
        ? rawRound.feedback
        : buildRoundFeedback(computed);
    const feedback = rawFeedback.replace(/\u3082\u3046\u3061\u3087\u3044/g, "もうちょっと");

    return {
      code,
      name: rawRound.name || (flagRef && flagRef.name) || "---",
      kana: rawRound.kana || (flagRef && flagRef.kana) || "",
      ruby: rawRound.ruby || (flagRef && flagRef.ruby) || null,
      guessRgb,
      targetRgb,
      guessHex,
      targetHex,
      score,
      feedback,
      isUnselectedTimeout,
    };
  }

  function showHistoryListView() {
    historyDetailToken++;
    clearBlobUrlPair(historyUrlState);
    historyDetailView.classList.add("hidden");
    historyList.classList.remove("hidden");
  }

  async function openHistoryRoundDetail(rawRound) {
    const detail = resolveHistoryRound(rawRound);
    const token = ++historyDetailToken;

    historyList.classList.add("hidden");
    historyDetailView.classList.remove("hidden");

    renderCountryNameRuby(historyDetailCountry, detail);
    historyDetailTag.textContent = detail.isUnselectedTimeout
      ? "TIME UP"
      : detail.score === MAX_ROUND_SCORE
        ? "PERFECT!"
        : "答え合わせ";
    historyDetailScore.textContent = detail.score.toLocaleString();
    historyDetailPerfect.classList.toggle(
      "hidden",
      detail.score !== MAX_ROUND_SCORE
    );
    if (historyDetailTimeup) {
      historyDetailTimeup.classList.toggle("hidden", !detail.isUnselectedTimeout);
    }
    historyDetailFeedback.textContent = detail.feedback;

    if (detail.guessRgb) {
      historyChipGuess.style.backgroundColor = rgbStr(detail.guessRgb);
      historyChipGuess.style.color = getContrastTextColor(detail.guessRgb);
      historyChipGuessVal.textContent = detail.guessHex;
    } else {
      historyChipGuess.style.backgroundColor = "#e2e8f0";
      historyChipGuess.style.color = "#475569";
      historyChipGuessVal.textContent = "未選択";
    }

    historyChipTarget.style.backgroundColor = rgbStr(detail.targetRgb);
    historyChipTarget.style.color = getContrastTextColor(detail.targetRgb);
    historyChipTargetVal.textContent = detail.targetHex;

    renderVisualRgbBars({
      guessRgb: detail.guessRgb,
      targetRgb: detail.targetRgb,
      isUnselected: detail.isUnselectedTimeout,
      trackBgsMap: historyTrackBgs,
      diffBandsMap: historyDiffBands,
      targetPinsMap: historyTargetPins,
      thumbsMap: historyThumbs,
      slidersMap: null,
    });

    historyFakeFlagCanvas.classList.add("hidden");
    historyFakeFlagImg.classList.remove("hidden");
    historyFakeFlagImg.src = `assets/flags/${detail.code}.svg`;
    historyRealFlagImg.src = `assets/flags/${detail.code}.svg`;

    try {
      const { img, svgText } = await loadFlagSvgData(detail.code);
      if (token !== historyDetailToken) return;

      const natSize = getSvgIntrinsicSize(img, svgText);
      const { w, h } = fitCanvasSize(natSize.w, natSize.h, CANVAS_WIDTH, CANVAS_HEIGHT);
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = w;
      tempCanvas.height = h;
      const tempCtx = tempCanvas.getContext("2d", { willReadFrequently: true });
      tempCtx.drawImage(img, 0, 0, w, h);
      const colorImage = tempCtx.getImageData(0, 0, w, h);

      renderCompareFlagPair({
        svgText,
        colorImage,
        natSize,
        targetRgb: detail.targetRgb,
        guessRgb: detail.guessRgb,
        isUnselected: detail.isUnselectedTimeout,
        pin: null,
        fakeImgEl: historyFakeFlagImg,
        fakeCanvasEl: historyFakeFlagCanvas,
        fakeCtxEl: historyFakeCtx,
        realImgEl: historyRealFlagImg,
        pinFallbackEl: null,
        urlState: historyUrlState,
      });
    } catch (_err) {
      // fallback already shows original SVGs safely
    }
  }

  function renderHistoryModal() {
    showHistoryListView();
    const { history } = loadHistoryStore();
    historyList.innerHTML = "";

    if (!history || history.length === 0) {
      const empty = document.createElement("div");
      empty.className = "ranking-empty";
      empty.textContent = "プレイ履歴がありません";
      historyList.appendChild(empty);
      return;
    }

    for (const game of history) {
      const card = document.createElement("div");
      card.className = "history-card";

      const head = document.createElement("div");
      head.className = "history-card-head";

      const dateEl = document.createElement("span");
      dateEl.className = "history-date";
      dateEl.textContent = formatPlayedAt(game.playedAt || Date.now());

      const right = document.createElement("div");
      right.className = "history-head-right";
      const rankPill = document.createElement("span");
      rankPill.className = "history-rank-pill";
      rankPill.textContent = game.rankTitle || "---";
      const timeSuffix =
        typeof game.clearTime === "number"
          ? ` · ${formatTimeLabel(game.clearTime)}`
          : "";
      const totalEl = document.createElement("span");
      totalEl.className = "history-total";
      totalEl.textContent = `${Number(game.totalScore || 0).toLocaleString()} pt${timeSuffix}`;
      right.append(rankPill, totalEl);

      head.append(dateEl, right);

      const roundsWrap = document.createElement("div");
      roundsWrap.className = "history-rounds";

      for (const r of game.rounds || []) {
        const resolved = resolveHistoryRound(r);
        const rBtn = document.createElement("button");
        rBtn.type = "button";
        rBtn.className = "history-round-row";
        rBtn.setAttribute("aria-label", `${resolved.name} の答え合わせ詳細を見る`);

        const img = document.createElement("img");
        img.className = "history-flag-img";
        img.src = `assets/flags/${resolved.code}.svg`;
        img.alt = resolved.name;

        const nameEl = document.createElement("span");
        nameEl.className = "history-country-name";
        renderCountryNameRuby(nameEl, resolved);

        const joined = document.createElement("div");
        joined.className = "history-mini-joined";
        const gHalf = document.createElement("div");
        if (resolved.guessHex) {
          gHalf.style.backgroundColor = resolved.guessHex;
        } else {
          gHalf.className = "final-mini-unselected";
        }
        const tHalf = document.createElement("div");
        tHalf.style.backgroundColor = resolved.targetHex;
        joined.append(gHalf, tHalf);

        const sEl = document.createElement("span");
        sEl.className = "history-round-score";
        sEl.textContent = `${Number(resolved.score || 0).toLocaleString()} pt`;

        const chevron = document.createElement("span");
        chevron.className = "history-round-chevron";
        chevron.textContent = "›";
        chevron.setAttribute("aria-hidden", "true");

        rBtn.append(img, nameEl, joined, sEl, chevron);
        rBtn.addEventListener("click", () => {
          openHistoryRoundDetail(r);
        });
        roundsWrap.appendChild(rBtn);
      }

      card.append(head, roundsWrap);
      historyList.appendChild(card);
    }
  }

  function openHistoryModal() {
    renderHistoryModal();
    modalHistory.classList.remove("hidden");
  }

  function closeHistoryModal() {
    modalHistory.classList.add("hidden");
    showHistoryListView();
  }

  function renderRankingEntries(res) {
    const isLocked = Boolean(res && res.locked);
    if (isLocked) {
      rankingLockedBanner.textContent = Ranking.LOCKED_MESSAGE;
      rankingLockedBanner.classList.remove("hidden");
      if (state.phase === "final") {
        applyFinalRankingLockedState();
      }
    } else {
      rankingLockedBanner.classList.add("hidden");
    }

    if (!isLocked && res.mode === "local_demo") {
      rankingModeNote.textContent =
        "※Firebase未設定のためローカルプレビュー記録を表示中（firebase-config.js設定で世界共有に切替）";
      rankingModeNote.classList.remove("hidden");
    } else if (!isLocked && res.mode === "offline") {
      rankingModeNote.textContent =
        "※現在ランキングサーバーに接続できません（オフライン表示）";
      rankingModeNote.classList.remove("hidden");
    } else {
      rankingModeNote.classList.add("hidden");
    }

    rankingList.innerHTML = "";
    if (!res.entries || res.entries.length === 0) {
      const empty = document.createElement("div");
      empty.className = "ranking-empty";
      empty.textContent = "今週のチャレンジャー募集中！";
      rankingList.appendChild(empty);
      return;
    }

    const myId = Ranking.getPlayerId();
    res.entries.forEach((entry, idx) => {
      const pos = idx + 1;
      const isSelf = entry.playerId && entry.playerId === myId;
      const row = document.createElement("div");
      row.className = `ranking-row${pos <= 3 ? ` rank-${pos}` : ""}${
        isSelf ? " is-self" : ""
      }`;

      const posEl = document.createElement("span");
      posEl.className = "ranking-pos";
      posEl.textContent = pos === 1 ? "🥇" : pos === 2 ? "🥈" : pos === 3 ? "🥉" : `${pos}`;

      const userCol = document.createElement("div");
      userCol.className = "ranking-user-col";
      const nameEl = document.createElement("span");
      nameEl.className = "ranking-user-name";
      nameEl.textContent = entry.name;
      const titleEl = document.createElement("span");
      titleEl.className = "ranking-user-title";
      titleEl.textContent = entry.title;
      userCol.append(nameEl, titleEl);
      if (isSelf) {
        const youEl = document.createElement("span");
        youEl.className = "ranking-you-pill";
        youEl.textContent = "YOU";
        userCol.appendChild(youEl);
      }

      const timeStr =
        typeof entry.clearTime === "number" && Number.isFinite(entry.clearTime)
          ? ` · ${formatTimeLabel(entry.clearTime)}`
          : "";
      const scoreEl = document.createElement("span");
      scoreEl.className = "ranking-user-score";
      scoreEl.textContent = `${entry.score.toLocaleString()} pt${timeStr}`;

      row.append(posEl, userCol, scoreEl);
      rankingList.appendChild(row);
    });
  }

  function updateCountdownDisplay() {
    rankingCountdown.textContent = Ranking.getJstWeeklyCountdown();
  }

  async function openRankingModal(prefetchedResult = null) {
    modalRanking.classList.remove("hidden");
    updateCountdownDisplay();
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(updateCountdownDisplay, 1000);

    if (prefetchedResult) {
      renderRankingEntries(prefetchedResult);
      return;
    }

    rankingList.innerHTML = '<div class="ranking-empty">読み込み中...</div>';
    rankingLockedBanner.classList.add("hidden");
    rankingModeNote.classList.add("hidden");
    const res = await Ranking.fetchWeeklyRanking(false);
    renderRankingEntries(res);
  }

  function closeRankingModal() {
    modalRanking.classList.add("hidden");
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  // --- Event Listeners ---
  for (const ch of ["r", "g", "b"]) {
    sliders[ch].addEventListener("input", (e) => {
      onSliderInput(ch, e.target.value);
    });
  }

  btnAction.addEventListener("click", () => {
    if (state.phase === "guessing") {
      submitCurrentGuess();
    } else if (state.phase === "revealed") {
      if (state.roundIndex + 1 < TOTAL_ROUNDS) {
        state.roundIndex += 1;
        startRound();
      } else {
        finishGame();
      }
    }
  });

  btnPlayAgain.addEventListener("click", startNewGame);

  btnOpenHistory.addEventListener("click", openHistoryModal);
  btnCloseHistory.addEventListener("click", closeHistoryModal);
  btnHistoryBack.addEventListener("click", showHistoryListView);
  modalHistory.addEventListener("click", (e) => {
    if (e.target === modalHistory) closeHistoryModal();
  });

  btnOpenRanking.addEventListener("click", () => openRankingModal(null));
  btnCloseRanking.addEventListener("click", closeRankingModal);
  modalRanking.addEventListener("click", (e) => {
    if (e.target === modalRanking) closeRankingModal();
  });

  inputPlayerName.addEventListener("input", updateNameWidthCounter);

  btnSubmitRanking.addEventListener("click", async () => {
    if (state.rankingSubmittedThisRun || !state.latestRecord) return;
    const rawName = inputPlayerName.value;
    const safeName = Ranking.sanitizePlayerName(rawName);
    savePlayerName(safeName === "名無し" && !rawName.trim() ? "" : safeName);

    btnSubmitRanking.disabled = true;
    btnSubmitRanking.textContent = "登録中...";

    const res = await Ranking.submitWeeklyRanking({
      name: safeName,
      score: state.latestRecord.totalScore,
      clearTime: normalizeClearTimeSec(state.latestRecord.clearTime),
      title: state.latestRecord.rankTitle,
    });

    if (res.locked || res.reason === "week_locked") {
      state.rankingSubmittedThisRun = true;
      applyFinalRankingLockedState();
      openRankingModal(res);
      return;
    }

    if (res.ok) {
      state.rankingSubmittedThisRun = true;
      inputPlayerName.disabled = true;
      btnSubmitRanking.textContent = "登録済み";
      rankingSubmitStatus.textContent = res.ranked
        ? `今週の世界 ${res.rank} 位にランクインしました！`
        : "送信完了（今週のTOP10圏外でした）";
      rankingSubmitStatus.classList.remove("hidden");
      openRankingModal(res);
    } else {
      btnSubmitRanking.disabled = false;
      btnSubmitRanking.textContent = "世界ランクに登録";
      rankingSubmitStatus.textContent =
        "通信エラーのため登録できませんでした。時間を置いて再試行してください。";
      rankingSubmitStatus.classList.remove("hidden");
    }
  });

  // Expose testable helpers
  Object.assign(window.IroGuesserFlags, {
    TOTAL_ROUNDS,
    MAX_TOTAL_SCORE,
    MAX_TOTAL_TIME_SEC,
    FIXED_PALETTE,
    TIME_LIMIT_SEC,
    SCORE_CONFIG,
    VALID_POOL,
    normalizeClearTimeSec,
    formatTimeLabel,
    createGameSession,
    calculateScore,
    buildShareText,
    getRankInfo,
    buildRoundFeedback,
    loadHistoryStore,
    recordCompletedGame,
    renderFinalScreen,
    finishGame,
    startNewGame,
    submitCurrentGuess,
    openHistoryModal,
    openHistoryRoundDetail,
    showHistoryListView,
    openRankingModal,
    getSvgIntrinsicSize,
    fitCanvasSize,
    startRound,
    renderTimerUi,
    renderRuby,
    loadRecentByDiff,
    saveRecentByDiff,
    recordRecentFlagCode,
    RECENT_MAX_BY_DIFF,
    getCurrentState: () => state,
  });

  // Boot directly into Q1 / 5
  startNewGame();
})();