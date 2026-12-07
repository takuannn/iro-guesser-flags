(function () {
  "use strict";

  const TOTAL_ROUNDS = 5;
  const MAX_ROUND_SCORE = 5000;
  const MAX_TOTAL_SCORE = TOTAL_ROUNDS * MAX_ROUND_SCORE;
  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 450;
  const STORAGE_PREFIX = "iro_guesser_flags_daily_";
  const PUBLIC_URL = "https://takuannn.github.io/iro-guesser-flags/";

  // Excel Standard 10-Color Palette (5 cols x 2 rows)
  const EXCEL_PALETTE = [
    { name: "濃い赤", hex: "#C00000", rgb: { r: 192, g: 0, b: 0 } },
    { name: "赤", hex: "#FF0000", rgb: { r: 255, g: 0, b: 0 } },
    { name: "オレンジ", hex: "#FFC000", rgb: { r: 255, g: 192, b: 0 } },
    { name: "黄", hex: "#FFFF00", rgb: { r: 255, g: 255, b: 0 } },
    { name: "黄緑", hex: "#92D050", rgb: { r: 146, g: 208, b: 80 } },
    { name: "緑", hex: "#00B050", rgb: { r: 0, g: 176, b: 80 } },
    { name: "水色", hex: "#00B0F0", rgb: { r: 0, g: 176, b: 240 } },
    { name: "青", hex: "#0070C0", rgb: { r: 0, g: 112, b: 192 } },
    { name: "濃い青", hex: "#002060", rgb: { r: 0, g: 32, b: 96 } },
    { name: "紫", hex: "#7030A0", rgb: { r: 112, g: 48, b: 160 } },
  ];

  // OKLab Scoring Configuration (国旗編おすすめ・スイートスポット設定)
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
    svgTextToImage,
    countryCodeToEmoji,
    recolorFlagSvg,
    rgbToOklab,
    findValidPin,
  } = window.IroGuesserFlags;

  // DOM Elements
  const hudProgress = document.getElementById("hud-progress");
  const hudMode = document.getElementById("hud-mode");
  const hudScore = document.getElementById("hud-score");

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
  const readouts = {
    r: document.getElementById("readout-r"),
    g: document.getElementById("readout-g"),
    b: document.getElementById("readout-b"),
  };

  const finalModeDate = document.getElementById("final-mode-date");
  const finalPlayedNote = document.getElementById("final-played-note");
  const finalTotal = document.getElementById("final-total");
  const finalBarFill = document.getElementById("final-bar-fill");
  const finalRankTitle = document.getElementById("final-rank-title");
  const finalList = document.getElementById("final-list");
  const btnShareX = document.getElementById("btn-share-x");
  const btnCopyResult = document.getElementById("btn-copy-result");
  const copyFeedback = document.getElementById("copy-feedback");
  const btnEndless = document.getElementById("btn-endless");
  const btnBackDaily = document.getElementById("btn-back-daily");

  let fakeObjectUrl = null;
  let realObjectUrl = null;
  let copyTimer = null;

  const state = {
    mode: "daily", // "daily" | "endless"
    phase: "loading", // "loading" | "guessing" | "revealed" | "final"
    dateKey: "",
    deck: [],
    shuffledPool: [],
    nextFallbackIdx: TOTAL_ROUNDS,
    roundIndex: 0,
    totalScore: 0,
    history: [],
    guessRgb: { r: 128, g: 128, b: 128 },
    selectedPaletteIndex: null,
    currentFlagData: null, // { flag, svgText, colorImage, pin }
    loadToken: 0,
  };

  // --- Deterministic JST Date & PRNG ---
  function getJstDateKey(nowMs = Date.now()) {
    const jst = new Date(nowMs + 9 * 60 * 60 * 1000);
    const y = jst.getUTCFullYear();
    const m = String(jst.getUTCMonth() + 1).padStart(2, "0");
    const d = String(jst.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleWithRng(items, rng) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function pickBonusHue(rng) {
    const roll = rng();
    if (roll < 0.25) return "orange";
    if (roll < 0.5) return "cyan";
    if (roll < 0.625) return "blue";
    if (roll < 0.75) return "green";
    if (roll < 0.875) return "yellow";
    return "red";
  }

  function createDeck(mode, dateKey) {
    const rng =
      mode === "daily"
        ? mulberry32(hashSeed(`iro-guesser-flags:${dateKey}`))
        : Math.random;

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
      pickBonusHue(rng),
      pickBonusHue(rng),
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
      const chosen = candidates[Math.floor(rng() * candidates.length)];
      usedCodes.add(chosen.code);
      candidatePool.push({ flag: chosen, preferredHue });
    }

    const shuffledCandidates = shuffleWithRng(candidatePool, rng);
    const deck = shuffledCandidates.slice(0, TOTAL_ROUNDS);
    const reserve = shuffledCandidates.slice(TOTAL_ROUNDS);
    const remaining = shuffleWithRng(
      FLAGS.filter((f) => !usedCodes.has(f.code)),
      rng
    ).map((flag) => ({ flag, preferredHue: null }));

    return {
      deck,
      shuffledPool: [...deck, ...reserve, ...remaining],
    };
  }

  // --- Storage Helpers ---
  function getDailyStorageKey(dateKey) {
    return `${STORAGE_PREFIX}${dateKey}`;
  }

  function loadDailyRecord(dateKey) {
    try {
      const raw = window.localStorage.getItem(getDailyStorageKey(dateKey));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        parsed.dateKey !== dateKey ||
        !Array.isArray(parsed.history) ||
        parsed.history.length !== TOTAL_ROUNDS
      ) {
        return null;
      }
      return parsed;
    } catch (_err) {
      return null;
    }
  }

  function saveDailyRecord(dateKey, record) {
    try {
      window.localStorage.setItem(
        getDailyStorageKey(dateKey),
        JSON.stringify(record)
      );
    } catch (_err) {
      // ignore storage errors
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

    // 1. Dark color factor
    const darkFactor = Math.max(0, Math.min(1, (0.35 - t.L) / 0.2));
    const effHueDz =
      SCORE_CONFIG.hueDeadzone + SCORE_CONFIG.darkHueBonus * darkFactor;
    const chromaFloor = 0.04 + SCORE_CONFIG.darkChromaFloor * darkFactor;

    // 2. Hue score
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

    // 3. Chroma score (asymmetric tolerance)
    const r = Math.hypot(t.a - g.a, t.b - g.b) / Math.max(Ct, chromaFloor);
    const rMax = Cg > Ct ? SCORE_CONFIG.chromaZeroHigh : SCORE_CONFIG.chromaZeroLow;
    const rEff = Math.max(0, r - SCORE_CONFIG.chromaDeadzone);
    const chromaSpan = Math.max(0.01, rMax - SCORE_CONFIG.chromaDeadzone);
    const sChroma = Math.max(
      0,
      1 - Math.pow(rEff / chromaSpan, SCORE_CONFIG.curveExp)
    );

    // 4. Lightness score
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
    if (res.score === MAX_ROUND_SCORE) return "完璧な色覚！完全一致です！";
    if (res.score >= 4750) return "ほぼ完璧！驚きの色覚精度です";

    const dSignedL = res.guessLab.L - res.targetLab.L;
    if (res.scoreHue >= 1450) {
      if (Math.abs(dSignedL) >= 0.055) {
        return dSignedL > 0
          ? "色味はバッチリ！もう少し暗め"
          : "色味はバッチリ！もう少し明るめ";
      }
      if (res.chromaDelta >= 0.03) return "色味はバッチリ！少し鮮やかすぎた";
      if (res.chromaDelta <= -0.03) return "色味はバッチリ！もう少し鮮やかに";
      return "かなり惜しい！あと一息です";
    }

    if (res.thetaDeg > 35) return "色味（色相）が少しズレています";
    if (res.chromaDelta >= 0.045) return "少し鮮やかすぎた（記憶色注意）";
    if (Math.abs(dSignedL) >= 0.06) {
      return dSignedL > 0
        ? "方向は◎！もう少し暗い色です"
        : "方向は◎！もう少し明るい色です";
    }
    return "近いトーン！少し色味を調整しよう";
  }

  function determineRankTitle(history, totalScore) {
    if (totalScore >= 24000) return "人間スポイト";
    if (totalScore >= 22000) return "国旗ソムリエ";

    const avgChromaDelta =
      history.reduce((s, r) => s + (r.chromaDelta || 0), 0) /
      Math.max(1, history.length);
    const overSatCount = history.filter((r) => (r.chromaDelta || 0) >= 0.025).length;
    const avgLight =
      history.reduce((s, r) => s + (r.scoreLight || 0), 0) /
      Math.max(1, history.length);

    if (avgChromaDelta >= 0.032 && overSatCount >= 3) {
      return "記憶色バイアス強め";
    }
    if (avgLight >= 1320) {
      return "モノクロ世界の住人";
    }
    if (totalScore >= 18000) return "色彩ハンター";
    return "自由な画伯";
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

    // Right: real full-color SVG
    const realBlob = new Blob([flagData.svgText], {
      type: "image/svg+xml;charset=utf-8",
    });
    realObjectUrl = URL.createObjectURL(realBlob);
    realFlagImg.src = realObjectUrl;

    // Left: recolored SVG (or canvas pixel replacement fallback + pin indicator)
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
    EXCEL_PALETTE.forEach((entry, idx) => {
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

    // Live channel gradients reflecting current other two channels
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
    const item = EXCEL_PALETTE[idx];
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

    // Deselect palette highlight when adjusted away from any preset (or keep match if exact)
    const exactMatch = EXCEL_PALETTE.findIndex(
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
    hudProgress.textContent = `Q${qNum} / ${TOTAL_ROUNDS}`;
    hudMode.textContent = state.mode === "daily" ? "DAILY" : "ENDLESS";
    hudMode.classList.toggle("hud-mode-daily", state.mode === "daily");
    hudMode.classList.toggle("hud-mode-endless", state.mode === "endless");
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
      const emoji = countryCodeToEmoji(flag.code);
      countryLabel.textContent = `${emoji} ${flag.name}`;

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

        const pinRng =
          state.mode === "daily"
            ? mulberry32(
                hashSeed(`${state.dateKey}-R${state.roundIndex}-${flag.code}`)
              )
            : Math.random;

        const pin = findValidPin(
          colorImage,
          CANVAS_WIDTH,
          CANVAS_HEIGHT,
          entry.preferredHue,
          pinRng
        );

        if (!pin) {
          throw new Error(`No valid chromatic pin found for ${flag.code}`);
        }

        toGrayscaleCanvas(colorImage);
        pinMarker.style.left = `${pin.x * 100}%`;
        pinMarker.style.top = `${pin.y * 100}%`;
        pinMarker.classList.remove("hidden");
        stageLoading.classList.add("hidden");

        state.currentFlagData = { flag, emoji, svgText, colorImage, pin };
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

    const { flag, emoji, pin } = state.currentFlagData;
    const targetRgb = { ...pin.rgb };
    const guessRgb = { ...state.guessRgb };
    const res = calculateScore(targetRgb, guessRgb);

    state.totalScore += res.score;
    state.history.push({
      code: flag.code,
      name: flag.name,
      emoji,
      guessRgb,
      targetRgb,
      score: res.score,
      scoreHue: res.scoreHue,
      scoreChroma: res.scoreChroma,
      scoreLight: res.scoreLight,
      chromaDelta: res.chromaDelta,
    });

    updateHeader();

    // Seamlessly switch in-place to Answer Reveal
    screenPlay.classList.remove("is-guessing");
    screenPlay.classList.add("is-revealed");

    stageGuess.classList.add("hidden");
    stageReveal.classList.remove("hidden");
    revealCountryLabel.textContent = `${emoji} ${flag.name}`;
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

      readouts[ch].textContent = `${gVal}/${tVal}`;
    }

    btnAction.textContent =
      state.roundIndex + 1 < TOTAL_ROUNDS ? "次の問題へ →" : "最終結果を見る";
    btnAction.disabled = false;
  }

  // --- Final Result & Share ---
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
    const dateDisp = record.dateKey.replace(/-/g, "/");
    const modePrefix =
      record.mode === "daily" ? `(${dateDisp})` : `(ENDLESS · ${dateDisp})`;
    const lines = [
      `IRO-GUESSER -国旗編- ${modePrefix}`,
      `🏆 ${record.totalScore.toLocaleString()} / ${MAX_TOTAL_SCORE.toLocaleString()} pt【${record.rankTitle}】`,
    ];

    for (const item of record.history) {
      const blocks = scoreToEmojiBlocks(item.score);
      const scoreLabel =
        item.score === MAX_ROUND_SCORE
          ? `${item.score.toLocaleString()} PERFECT!`
          : item.score.toLocaleString();
      lines.push(`${item.emoji} ${blocks} (${scoreLabel})`);
    }

    lines.push("#IROGUESSER");
    lines.push(getSharePublicUrl());
    return lines.join("\n");
  }

  function renderFinalScreen(record, isAlreadyPlayedDaily = false) {
    state.phase = "final";
    screenPlay.classList.add("hidden");
    screenFinal.classList.remove("hidden");
    copyFeedback.classList.add("hidden");

    state.mode = record.mode;
    state.totalScore = record.totalScore;
    hudProgress.textContent = `${TOTAL_ROUNDS} / ${TOTAL_ROUNDS}`;
    hudMode.textContent = record.mode === "daily" ? "DAILY" : "ENDLESS";
    hudMode.classList.toggle("hud-mode-daily", record.mode === "daily");
    hudMode.classList.toggle("hud-mode-endless", record.mode === "endless");
    hudScore.textContent = `${record.totalScore.toLocaleString()} pt`;

    const dateDisp = record.dateKey.replace(/-/g, "/");
    finalModeDate.textContent =
      record.mode === "daily" ? `DAILY · ${dateDisp}` : `ENDLESS · ${dateDisp}`;
    finalPlayedNote.classList.toggle("hidden", !isAlreadyPlayedDaily);

    finalTotal.textContent = record.totalScore.toLocaleString();
    const pct = Math.min(100, (record.totalScore / MAX_TOTAL_SCORE) * 100);
    finalBarFill.style.width = `${pct}%`;
    finalRankTitle.textContent = record.rankTitle;

    finalList.innerHTML = "";
    for (const item of record.history) {
      const row = document.createElement("div");
      row.className = "final-row";

      const country = document.createElement("div");
      country.className = "final-row-country";
      const emojiEl = document.createElement("span");
      emojiEl.className = "final-flag-emoji";
      emojiEl.textContent = item.emoji;
      const nameEl = document.createElement("span");
      nameEl.className = "final-country-name";
      nameEl.textContent = item.name;
      country.append(emojiEl, nameEl);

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

    const shareText = buildShareText(record);
    btnShareX.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      shareText
    )}`;
    btnCopyResult.dataset.shareText = shareText;

    const existingDaily = loadDailyRecord(state.dateKey);
    btnBackDaily.classList.toggle(
      "hidden",
      !(record.mode === "endless" && existingDaily)
    );
  }

  function finishGame() {
    const rankTitle = determineRankTitle(state.history, state.totalScore);
    const record = {
      mode: state.mode,
      dateKey: state.dateKey,
      totalScore: state.totalScore,
      rankTitle,
      history: state.history.slice(),
    };
    if (state.mode === "daily") {
      saveDailyRecord(state.dateKey, record);
    }
    renderFinalScreen(record, false);
  }

  function startMode(mode) {
    state.mode = mode;
    state.dateKey = getJstDateKey();
    state.roundIndex = 0;
    state.totalScore = 0;
    state.history = [];
    const { deck, shuffledPool } = createDeck(mode, state.dateKey);
    state.deck = deck;
    state.shuffledPool = shuffledPool;
    state.nextFallbackIdx = TOTAL_ROUNDS;
    startRound();
  }

  // --- Event Bindings ---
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

  btnEndless.addEventListener("click", () => {
    startMode("endless");
  });

  btnBackDaily.addEventListener("click", () => {
    const rec = loadDailyRecord(state.dateKey);
    if (rec) {
      renderFinalScreen(rec, true);
    }
  });

  // Expose testable helpers
  Object.assign(window.IroGuesserFlags, {
    EXCEL_PALETTE,
    SCORE_CONFIG,
    getJstDateKey,
    createDeck,
    calculateScore,
    buildShareText,
    determineRankTitle,
  });

  // Boot immediately (Zero-menu instant play or today's Daily summary if already finished)
  renderPaletteButtons();
  state.dateKey = getJstDateKey();
  const savedDaily = loadDailyRecord(state.dateKey);
  if (savedDaily) {
    renderFinalScreen(savedDaily, true);
  } else {
    startMode("daily");
  }
})();
