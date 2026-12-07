(function () {
  "use strict";

  const TOTAL_ROUNDS = 3;
  const MAX_ROUND_SCORE = 5000;
  const MAX_TOTAL_SCORE = TOTAL_ROUNDS * MAX_ROUND_SCORE;
  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 450;
  const RECORDS_STORAGE_KEY = "iro_guesser_flags_records_v1";
  const PLAYER_NAME_STORAGE_KEY = "iro_guesser_flags_player_name";
  const PUBLIC_URL = "https://takuannn.github.io/iro-guesser-flags/";

  // Excel標準10色 ＋ 国旗頻出6色 ＝ 16色パレット（4列 × 4段）
  const PALETTE_16 = [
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

  // OKLab Scoring Configuration (国旗編おすすめ設定)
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
    loadFlagSvgData,
    countryCodeToEmoji,
    recolorFlagSvg,
    rgbToOklab,
    findValidPin,
  } = window.IroGuesserFlags;

  const Ranking = window.IroGuesserRanking;

  // DOM Elements
  const hudProgress = document.getElementById("hud-progress");
  const hudScore = document.getElementById("hud-score");
  const btnOpenRecords = document.getElementById("btn-open-records");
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
  const countryLabel = document.getElementById("country-label");

  const fakeFlagImg = document.getElementById("fake-flag-img");
  const fakeFlagCanvas = document.getElementById("fake-flag-canvas");
  const fakeCtx = fakeFlagCanvas.getContext("2d", { willReadFrequently: true });
  const fakePinFallback = document.getElementById("fake-pin-fallback");
  const realFlagImg = document.getElementById("real-flag-img");
  const revealCountryLabel = document.getElementById("reveal-country-label");
  const badgeCountryBest = document.getElementById("badge-country-best");
  const revealTag = document.getElementById("reveal-tag");

  const previewGuess = document.getElementById("preview-guess");
  const previewBar = document.getElementById("preview-bar");
  const previewReveal = document.getElementById("preview-reveal");
  const roundScoreNum = document.getElementById("round-score-num");
  const badgePerfect = document.getElementById("badge-perfect");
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
  const finalBarFill = document.getElementById("final-bar-fill");
  const finalRankTitle = document.getElementById("final-rank-title");
  const finalRankComment = document.getElementById("final-rank-comment");
  const finalList = document.getElementById("final-list");

  const rankingFormWrap = document.getElementById("ranking-form-wrap");
  const rankingEncourageWrap = document.getElementById("ranking-encourage-wrap");
  const rankingEncourageText = document.getElementById("ranking-encourage-text");
  const inputPlayerName = document.getElementById("input-player-name");
  const nameWidthCounter = document.getElementById("name-width-counter");
  const btnSubmitRanking = document.getElementById("btn-submit-ranking");
  const rankingSubmitStatus = document.getElementById("ranking-submit-status");

  const btnShareX = document.getElementById("btn-share-x");
  const btnCopyResult = document.getElementById("btn-copy-result");
  const copyFeedback = document.getElementById("copy-feedback");
  const btnPlayAgain = document.getElementById("btn-play-again");

  // Modals
  const modalRecords = document.getElementById("modal-records");
  const btnCloseRecords = document.getElementById("btn-close-records");
  const recBestTotal = document.getElementById("rec-best-total");
  const recCoverage = document.getElementById("rec-coverage");
  const recAvgScore = document.getElementById("rec-avg-score");
  const btnSortScore = document.getElementById("btn-sort-score");
  const btnSortName = document.getElementById("btn-sort-name");
  const recordsCountryList = document.getElementById("records-country-list");

  const modalRanking = document.getElementById("modal-ranking");
  const btnCloseRanking = document.getElementById("btn-close-ranking");
  const rankingCountdown = document.getElementById("ranking-countdown");
  const rankingModeNote = document.getElementById("ranking-mode-note");
  const rankingList = document.getElementById("ranking-list");

  let fakeObjectUrl = null;
  let realObjectUrl = null;
  let copyTimer = null;
  let countdownTimer = null;

  const state = {
    phase: "loading", // "loading" | "guessing" | "revealed" | "final"
    deck: [],
    shuffledPool: [],
    nextFallbackIdx: TOTAL_ROUNDS,
    roundIndex: 0,
    totalScore: 0,
    history: [],
    guessRgb: { r: 128, g: 128, b: 128 },
    selectedPaletteIndex: null,
    currentFlagData: null,
    loadToken: 0,
    recordsSort: "score", // "score" | "name"
    latestRecord: null,
    rankingSubmittedThisRun: false,
  };

  // --- Deck Selection (Always Random 3 Unique Countries) ---
  function shuffleArray(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function pickBonusHue() {
    const roll = Math.random();
    if (roll < 0.25) return "orange";
    if (roll < 0.5) return "cyan";
    if (roll < 0.625) return "blue";
    if (roll < 0.75) return "green";
    if (roll < 0.875) return "yellow";
    return "red";
  }

  function createRandomDeck() {
    const rarityOrder = ["orange", "cyan", "yellow", "green", "blue", "red"];
    const slots = [
      "red",
      "red",
      "blue",
      "blue",
      "green",
      "green",
      "yellow",
      "yellow",
      pickBonusHue(),
      pickBonusHue(),
    ];
    slots.sort((a, b) => rarityOrder.indexOf(a) - rarityOrder.indexOf(b));

    const usedCodes = new Set();
    const candidatePool = [];

    for (const preferredHue of slots) {
      let candidates = FLAGS.filter(
        (f) => !usedCodes.has(f.code) && f.hues.includes(preferredHue)
      );
      if (candidates.length === 0) {
        candidates = FLAGS.filter((f) => !usedCodes.has(f.code));
      }
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      usedCodes.add(chosen.code);
      candidatePool.push({ flag: chosen, preferredHue });
    }

    const shuffledCandidates = shuffleArray(candidatePool);
    const deck = shuffledCandidates.slice(0, TOTAL_ROUNDS);
    const reserve = shuffledCandidates.slice(TOTAL_ROUNDS);
    const remaining = shuffleArray(
      FLAGS.filter((f) => !usedCodes.has(f.code))
    ).map((flag) => ({ flag, preferredHue: null }));

    return {
      deck,
      shuffledPool: [...deck, ...reserve, ...remaining],
    };
  }

  // --- Personal Records (localStorage) ---
  function loadPersonalRecords() {
    const empty = {
      bestTotal: 0,
      gamesPlayed: 0,
      totalScoreSum: 0,
      countries: {},
    };
    try {
      const raw = window.localStorage.getItem(RECORDS_STORAGE_KEY);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      return {
        bestTotal: Number(parsed.bestTotal) || 0,
        gamesPlayed: Number(parsed.gamesPlayed) || 0,
        totalScoreSum: Number(parsed.totalScoreSum) || 0,
        countries:
          parsed.countries && typeof parsed.countries === "object"
            ? parsed.countries
            : {},
      };
    } catch (_err) {
      return empty;
    }
  }

  function savePersonalRecords(records) {
    try {
      window.localStorage.setItem(
        RECORDS_STORAGE_KEY,
        JSON.stringify(records)
      );
    } catch (_err) {
      // ignore
    }
  }

  function recordCountryAttempt(code, score) {
    const rec = loadPersonalRecords();
    const prev = rec.countries[code];
    const prevBest = prev && typeof prev.best === "number" ? prev.best : -1;
    const isNewCountryBest = score > prevBest;
    rec.countries[code] = {
      best: Math.max(prevBest, score),
      plays: (prev && Number(prev.plays) ? Number(prev.plays) : 0) + 1,
    };
    savePersonalRecords(rec);
    return isNewCountryBest;
  }

  function recordGameCompletion(totalScore) {
    const rec = loadPersonalRecords();
    const isNewTotalBest = totalScore > rec.bestTotal;
    if (isNewTotalBest) {
      rec.bestTotal = totalScore;
    }
    rec.gamesPlayed += 1;
    rec.totalScoreSum += totalScore;
    savePersonalRecords(rec);
    return isNewTotalBest;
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
    if (res.score === MAX_ROUND_SCORE) return "完璧！完全に覚えてる！";
    if (res.score >= 4750) return "ほぼ完璧！この国旗の色を熟知してますね";

    const dSignedL = res.guessLab.L - res.targetLab.L;
    if (res.scoreHue >= 1450) {
      if (Math.abs(dSignedL) >= 0.055) {
        return dSignedL > 0
          ? "惜しい！この国の色はもうちょい暗め"
          : "惜しい！この国の色はもうちょい明るめ";
      }
      if (res.chromaDelta >= 0.03) return "惜しい！本物はもう少し落ち着いた色";
      if (res.chromaDelta <= -0.03) return "惜しい！本物はもう少し鮮やかな色";
      return "かなり近い！あとほんの一歩です";
    }

    if (res.thetaDeg > 35) return "この国の色とはちょっと違う色味かも";
    if (res.chromaDelta >= 0.045) return "イメージより少し落ち着いた色でした";
    if (Math.abs(dSignedL) >= 0.06) {
      return dSignedL > 0
        ? "雰囲気は◎！本物はもうちょい濃い色"
        : "雰囲気は◎！本物はもうちょい明るい色";
    }
    return "いい線！細かな濃淡を微調整しよう";
  }

  function getRankInfo(totalScore) {
    if (totalScore >= 14200) {
      return {
        title: "国旗マスター",
        comment: "世界の国旗の色を完璧に記憶している頂点レベル！",
      };
    }
    if (totalScore >= 12800) {
      return {
        title: "国旗博士",
        comment: "細かい濃淡まで把握している国旗の専門家！",
      };
    }
    if (totalScore >= 11000) {
      return {
        title: "エリート国旗戦士",
        comment: "かなりの国旗通！あと一歩で国旗博士クラス",
      };
    }
    if (totalScore >= 8800) {
      return {
        title: "熟練者",
        comment: "世界の国旗の配色をしっかり掴んでいる実力派！",
      };
    }
    if (totalScore >= 6500) {
      return {
        title: "中級者",
        comment: "だいたい合ってる！濃淡を意識するとさらに伸びる",
      };
    }
    return {
      title: "期待のルーキー",
      comment: "ここから世界の国旗をマスターしていこう！",
    };
  }

  // --- Fake Flag Rendering ---
  function clearRevealBlobUrls() {
    if (fakeObjectUrl) {
      URL.revokeObjectURL(fakeObjectUrl);
      fakeObjectUrl = null;
    }
    if (realObjectUrl) {
      URL.revokeObjectURL(realObjectUrl);
      realObjectUrl = null;
    }
  }

  function setCanvasPixelFallback(colorImage, targetRgb, guessRgb) {
    const src = colorImage.data;
    const out = fakeCtx.createImageData(CANVAS_WIDTH, CANVAS_HEIGHT);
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

    fakeCtx.putImageData(out, 0, 0);
    return replacedPixels;
  }

  function renderCompareFlags(flagData, targetRgb, guessRgb) {
    clearRevealBlobUrls();
    fakePinFallback.classList.add("hidden");

    const realBlob = new Blob([flagData.svgText], {
      type: "image/svg+xml;charset=utf-8",
    });
    realObjectUrl = URL.createObjectURL(realBlob);
    realFlagImg.src = realObjectUrl;

    const recolored = recolorFlagSvg(flagData.svgText, targetRgb, guessRgb);
    if (recolored.replacedCount > 0) {
      fakeFlagCanvas.classList.add("hidden");
      fakeFlagImg.classList.remove("hidden");
      const fakeBlob = new Blob([recolored.svgText], {
        type: "image/svg+xml;charset=utf-8",
      });
      fakeObjectUrl = URL.createObjectURL(fakeBlob);
      fakeFlagImg.src = fakeObjectUrl;
    } else {
      fakeFlagImg.classList.add("hidden");
      fakeFlagCanvas.classList.remove("hidden");
      const replacedPx = setCanvasPixelFallback(
        flagData.colorImage,
        targetRgb,
        guessRgb
      );
      if (replacedPx < CANVAS_WIDTH * CANVAS_HEIGHT * 0.005) {
        fakePinFallback.style.left = `${flagData.pin.x * 100}%`;
        fakePinFallback.style.top = `${flagData.pin.y * 100}%`;
        fakePinFallback.style.backgroundColor = rgbStr(guessRgb);
        fakePinFallback.classList.remove("hidden");
      }
    }
  }

  // --- UI Synchronization ---
  function renderPaletteButtons() {
    paletteGrid.innerHTML = "";
    PALETTE_16.forEach((entry, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-btn";
      btn.style.backgroundColor = entry.hex;
      btn.title = `${entry.name} (${entry.hex})`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.setAttribute("aria-label", entry.name);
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
      thumbs[ch].style.left = `calc(8px + (100% - 16px) * ${val / 255})`;
    }

    previewBar.style.backgroundColor = rgbStr(state.guessRgb);
  }

  function selectPaletteColor(idx) {
    const item = PALETTE_16[idx];
    if (!item) return;
    state.selectedPaletteIndex = idx;
    state.guessRgb = { ...item.rgb };
    syncPaletteHighlight();
    updateSlidersAndPreview();
  }

  function onSliderInput(ch, rawVal) {
    if (state.phase !== "guessing") return;
    const v = Math.min(255, Math.max(0, Number(rawVal) || 0));
    state.guessRgb[ch] = v;

    const exactMatch = PALETTE_16.findIndex(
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
    const qNum = Math.min(TOTAL_ROUNDS, state.roundIndex + 1);
    hudProgress.textContent =
      state.phase === "final"
        ? `${TOTAL_ROUNDS} / ${TOTAL_ROUNDS}`
        : `Q${qNum} / ${TOTAL_ROUNDS}`;
    hudScore.textContent = `${state.totalScore.toLocaleString()} pt`;
  }

  function toGrayscaleCanvas(colorImage) {
    const grayImage = grayCtx.createImageData(CANVAS_WIDTH, CANVAS_HEIGHT);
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
    screenFinal.classList.add("hidden");
    screenPlay.classList.remove("hidden", "is-revealed");
    screenPlay.classList.add("is-guessing");

    stageReveal.classList.add("hidden");
    stageGuess.classList.remove("hidden");
    badgeCountryBest.classList.add("hidden");

    previewReveal.classList.add("hidden");
    previewGuess.classList.remove("hidden");

    paletteGrid.classList.remove("is-locked");
    for (const ch of ["r", "g", "b"]) {
      sliders[ch].disabled = false;
      diffBands[ch].classList.add("hidden");
      targetPins[ch].classList.add("hidden");
    }

    state.selectedPaletteIndex = null;
    state.guessRgb = { r: 128, g: 128, b: 128 };
    syncPaletteHighlight();
    updateSlidersAndPreview();

    btnAction.textContent = "この色で決定";
    btnAction.disabled = true;
  }

  function prefetchNext() {
    const nextIdx = state.roundIndex + 1;
    if (nextIdx >= state.deck.length) return;
    loadFlagSvgData(state.deck[nextIdx].flag.code).catch(() => {});
  }

  async function startRound() {
    const token = ++state.loadToken;
    state.phase = "loading";
    updateHeader();
    resetToGuessingView();

    pinMarker.classList.add("hidden");
    stageLoading.classList.remove("hidden");
    grayCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    colorCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    while (true) {
      if (token !== state.loadToken) return;
      const entry = state.deck[state.roundIndex];
      const flag = entry.flag;
      // 問題画面では国旗絵文字を表示しない（色バレ防止）
      countryLabel.textContent = flag.name;

      try {
        const { img, svgText } = await loadFlagSvgData(flag.code);
        if (token !== state.loadToken) return;

        colorCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        colorCtx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        const colorImage = colorCtx.getImageData(
          0,
          0,
          CANVAS_WIDTH,
          CANVAS_HEIGHT
        );

        const pin = findValidPin(
          colorImage,
          CANVAS_WIDTH,
          CANVAS_HEIGHT,
          entry.preferredHue,
          Math.random
        );

        if (!pin) {
          throw new Error(`No valid chromatic pin found for ${flag.code}`);
        }

        toGrayscaleCanvas(colorImage);
        pinMarker.style.left = `${pin.x * 100}%`;
        pinMarker.style.top = `${pin.y * 100}%`;
        pinMarker.classList.remove("hidden");
        stageLoading.classList.add("hidden");

        state.currentFlagData = { flag, svgText, colorImage, pin };
        state.phase = "guessing";
        btnAction.disabled = false;
        prefetchNext();
        return;
      } catch (_err) {
        if (token !== state.loadToken) return;
        if (state.nextFallbackIdx < state.shuffledPool.length) {
          state.deck[state.roundIndex] =
            state.shuffledPool[state.nextFallbackIdx++];
        } else {
          stageLoading.textContent =
            "国旗の読み込みに失敗しました。再読み込みしてください。";
          return;
        }
      }
    }
  }

  function submitCurrentGuess() {
    if (state.phase !== "guessing" || !state.currentFlagData) return;
    state.phase = "revealed";

    const { flag, pin } = state.currentFlagData;
    const targetRgb = { ...pin.rgb };
    const guessRgb = { ...state.guessRgb };
    const res = calculateScore(targetRgb, guessRgb);
    const isCountryBest = recordCountryAttempt(flag.code, res.score);

    state.totalScore += res.score;
    state.history.push({
      code: flag.code,
      name: flag.name,
      guessRgb,
      targetRgb,
      score: res.score,
    });

    updateHeader();

    screenPlay.classList.remove("is-guessing");
    screenPlay.classList.add("is-revealed");

    stageGuess.classList.add("hidden");
    stageReveal.classList.remove("hidden");
    revealCountryLabel.textContent = flag.name;
    badgeCountryBest.classList.toggle("hidden", !isCountryBest);
    revealTag.textContent = res.score === MAX_ROUND_SCORE ? "PERFECT!" : "答え合わせ";
    renderCompareFlags(state.currentFlagData, targetRgb, guessRgb);

    previewGuess.classList.add("hidden");
    previewReveal.classList.remove("hidden");
    roundScoreNum.textContent = res.score.toLocaleString();
    badgePerfect.classList.toggle("hidden", res.score !== MAX_ROUND_SCORE);
    roundFeedback.textContent = buildRoundFeedback(res);

    chipGuess.style.backgroundColor = rgbStr(guessRgb);
    chipGuess.style.color = getContrastTextColor(guessRgb);
    chipGuessVal.textContent = rgbToHex(guessRgb);

    chipTarget.style.backgroundColor = rgbStr(targetRgb);
    chipTarget.style.color = getContrastTextColor(targetRgb);
    chipTargetVal.textContent = rgbToHex(targetRgb);

    paletteGrid.classList.add("is-locked");

    for (const ch of ["r", "g", "b"]) {
      const gVal = guessRgb[ch];
      const tVal = targetRgb[ch];
      const lo = Math.min(gVal, tVal) / 255;
      const hi = Math.max(gVal, tVal) / 255;

      sliders[ch].disabled = true;
      targetPins[ch].style.left = `calc(8px + (100% - 16px) * ${tVal / 255})`;
      targetPins[ch].classList.remove("hidden");

      if (lo === hi) {
        diffBands[ch].classList.add("hidden");
      } else {
        diffBands[ch].style.left = `calc(8px + (100% - 16px) * ${lo})`;
        diffBands[ch].style.width = `calc((100% - 16px) * ${hi - lo})`;
        diffBands[ch].classList.remove("hidden");
      }
    }

    btnAction.textContent =
      state.roundIndex + 1 < TOTAL_ROUNDS ? "次の問題へ →" : "最終結果を見る";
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
      "IRO-GUESSER -国旗編-",
      `🏆 ${record.totalScore.toLocaleString()} / ${MAX_TOTAL_SCORE.toLocaleString()} pt【${record.rankTitle}】`,
    ];

    // シェアテキスト内には国旗絵文字を付与（ネタバレなし・3問構成）
    for (const item of record.history) {
      const emoji = countryCodeToEmoji(item.code);
      const blocks = scoreToEmojiBlocks(item.score);
      const scoreLabel =
        item.score === MAX_ROUND_SCORE
          ? `${item.score.toLocaleString()} PERFECT!`
          : item.score.toLocaleString();
      lines.push(`${emoji} ${blocks} (${scoreLabel})`);
    }

    lines.push("#IROGUESSER");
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

  function renderFinalScreen(record, isNewRecord) {
    state.phase = "final";
    state.latestRecord = record;
    state.rankingSubmittedThisRun = false;
    updateHeader();

    screenPlay.classList.add("hidden");
    screenFinal.classList.remove("hidden");
    copyFeedback.classList.add("hidden");

    badgeNewRecord.classList.toggle("hidden", !isNewRecord);
    finalTotal.textContent = record.totalScore.toLocaleString();
    const pct = Math.min(100, (record.totalScore / MAX_TOTAL_SCORE) * 100);
    finalBarFill.style.width = `${pct}%`;

    finalRankTitle.textContent = record.rankTitle;
    finalRankComment.textContent = record.rankComment;

    // 振り返りリスト：国旗絵文字は使わずSVG国旗サムネイルを使用
    finalList.innerHTML = "";
    for (const item of record.history) {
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
      nameEl.textContent = item.name;
      country.append(flagImg, nameEl);

      const joined = document.createElement("div");
      joined.className = "final-mini-joined";
      const gHalf = document.createElement("div");
      gHalf.style.backgroundColor = rgbStr(item.guessRgb);
      const tHalf = document.createElement("div");
      tHalf.style.backgroundColor = rgbStr(item.targetRgb);
      joined.append(gHalf, tHalf);

      const scoreEl = document.createElement("span");
      scoreEl.className = "final-row-score";
      scoreEl.textContent = `${item.score.toLocaleString()} pt`;

      row.append(country, joined, scoreEl);
      finalList.appendChild(row);
    }

    // 世界ランキング挑戦資格（国旗博士 12,800 pt 以上限定）
    if (record.totalScore >= Ranking.MIN_QUALIFY_SCORE) {
      rankingFormWrap.classList.remove("hidden");
      rankingEncourageWrap.classList.add("hidden");
      rankingSubmitStatus.classList.add("hidden");
      btnSubmitRanking.disabled = false;
      btnSubmitRanking.textContent = "ランキングに登録";
      inputPlayerName.disabled = false;
      inputPlayerName.value = Ranking.clampDisplayWidth(
        loadSavedPlayerName(),
        Ranking.MAX_NAME_WIDTH
      );
      updateNameWidthCounter();
    } else {
      rankingFormWrap.classList.add("hidden");
      rankingEncourageWrap.classList.remove("hidden");
      const needed = Ranking.MIN_QUALIFY_SCORE - record.totalScore;
      rankingEncourageText.textContent = `あと ${needed.toLocaleString()} pt で『国旗博士』昇格＆世界ランキング挑戦権！`;
    }

    const shareText = buildShareText(record);
    btnShareX.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      shareText
    )}`;
    btnCopyResult.dataset.shareText = shareText;
  }

  function finishGame() {
    const rank = getRankInfo(state.totalScore);
    const isNewRecord = recordGameCompletion(state.totalScore);
    const record = {
      totalScore: state.totalScore,
      rankTitle: rank.title,
      rankComment: rank.comment,
      history: state.history.slice(),
    };
    renderFinalScreen(record, isNewRecord);
  }

  function startNewGame() {
    state.roundIndex = 0;
    state.totalScore = 0;
    state.history = [];
    state.latestRecord = null;
    const { deck, shuffledPool } = createRandomDeck();
    state.deck = deck;
    state.shuffledPool = shuffledPool;
    state.nextFallbackIdx = TOTAL_ROUNDS;
    startRound();
  }

  // --- Modals: マイ記録 & 世界ランク ---
  function renderRecordsModal() {
    const rec = loadPersonalRecords();
    const playedCodes = Object.keys(rec.countries).filter(
      (c) => rec.countries[c] && rec.countries[c].plays > 0
    );
    const avg =
      rec.gamesPlayed > 0 ? Math.round(rec.totalScoreSum / rec.gamesPlayed) : 0;

    recBestTotal.textContent = `${rec.bestTotal.toLocaleString()} pt`;
    recCoverage.textContent = `${playedCodes.length} / ${FLAGS.length}カ国`;
    recAvgScore.textContent = `${avg.toLocaleString()} pt`;

    btnSortScore.classList.toggle("is-active", state.recordsSort === "score");
    btnSortName.classList.toggle("is-active", state.recordsSort === "name");

    const rows = FLAGS.map((flag) => {
      const stats = rec.countries[flag.code];
      const hasPlayed = stats && typeof stats.best === "number" && stats.best >= 0;
      return {
        code: flag.code,
        name: flag.name,
        best: hasPlayed ? stats.best : -1,
      };
    });

    if (state.recordsSort === "score") {
      rows.sort(
        (a, b) => b.best - a.best || a.name.localeCompare(b.name, "ja")
      );
    } else {
      rows.sort((a, b) => a.name.localeCompare(b.name, "ja"));
    }

    recordsCountryList.innerHTML = "";
    for (const r of rows) {
      const row = document.createElement("div");
      row.className =
        r.best >= 0 ? "record-country-row" : "record-country-row is-unplayed";

      const img = document.createElement("img");
      img.className = "record-flag-img";
      img.src = `assets/flags/${r.code}.svg`;
      img.alt = r.name;
      img.loading = "lazy";

      const nameEl = document.createElement("span");
      nameEl.className = "record-country-name";
      nameEl.textContent = r.name;

      const scoreEl = document.createElement("span");
      scoreEl.className = "record-country-score";
      scoreEl.textContent = r.best >= 0 ? `${r.best.toLocaleString()} pt` : "未挑戦";

      row.append(img, nameEl, scoreEl);
      recordsCountryList.appendChild(row);
    }
  }

  function openRecordsModal() {
    renderRecordsModal();
    modalRecords.classList.remove("hidden");
  }

  function closeRecordsModal() {
    modalRecords.classList.add("hidden");
  }

  function renderRankingEntries(res) {
    if (res.mode === "local_demo") {
      rankingModeNote.textContent =
        "※Firebase未設定のためローカルプレビュー記録を表示中（firebase-config.js設定で世界共有に切替）";
      rankingModeNote.classList.remove("hidden");
    } else if (res.mode === "offline") {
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
      empty.textContent = "本日のチャレンジャー募集中！";
      rankingList.appendChild(empty);
      return;
    }

    res.entries.forEach((entry, idx) => {
      const pos = idx + 1;
      const row = document.createElement("div");
      row.className = `ranking-row${pos <= 3 ? ` rank-${pos}` : ""}`;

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

      const scoreEl = document.createElement("span");
      scoreEl.className = "ranking-user-score";
      scoreEl.textContent = `${entry.score.toLocaleString()} pt`;

      row.append(posEl, userCol, scoreEl);
      rankingList.appendChild(row);
    });
  }

  function updateCountdownDisplay() {
    rankingCountdown.textContent = Ranking.getJstCountdown();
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
    rankingModeNote.classList.add("hidden");
    const res = await Ranking.fetchDailyRanking(false);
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

  btnOpenRecords.addEventListener("click", openRecordsModal);
  btnCloseRecords.addEventListener("click", closeRecordsModal);
  modalRecords.addEventListener("click", (e) => {
    if (e.target === modalRecords) closeRecordsModal();
  });

  btnSortScore.addEventListener("click", () => {
    state.recordsSort = "score";
    renderRecordsModal();
  });
  btnSortName.addEventListener("click", () => {
    state.recordsSort = "name";
    renderRecordsModal();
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

    const res = await Ranking.submitDailyRanking({
      name: safeName,
      score: state.latestRecord.totalScore,
      title: state.latestRecord.rankTitle,
    });

    if (res.ok) {
      state.rankingSubmittedThisRun = true;
      inputPlayerName.disabled = true;
      btnSubmitRanking.textContent = "登録済み";
      rankingSubmitStatus.textContent = res.ranked
        ? `本日の世界 ${res.rank} 位にランクインしました！`
        : "送信完了（本日のTOP10圏外でした）";
      rankingSubmitStatus.classList.remove("hidden");
      openRankingModal(res);
    } else {
      btnSubmitRanking.disabled = false;
      btnSubmitRanking.textContent = "ランキングに登録";
      rankingSubmitStatus.textContent =
        "通信エラーのため登録できませんでした。時間を置いて再試行してください。";
      rankingSubmitStatus.classList.remove("hidden");
    }
  });

  btnCopyResult.addEventListener("click", async () => {
    const text = btnCopyResult.dataset.shareText || "";
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("Clipboard API unavailable");
      }
    } catch (_err) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    copyFeedback.classList.remove("hidden");
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyFeedback.classList.add("hidden");
    }, 2200);
  });

  // Expose testable helpers
  Object.assign(window.IroGuesserFlags, {
    PALETTE_16,
    SCORE_CONFIG,
    createRandomDeck,
    calculateScore,
    buildShareText,
    getRankInfo,
    buildRoundFeedback,
    loadPersonalRecords,
  });

  // Boot directly into Q1 / 3
  renderPaletteButtons();
  startNewGame();
})();
