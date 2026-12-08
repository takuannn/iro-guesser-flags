(function () {
  "use strict";

  const FLAGS = [
    { code: "jp", name: "日本", hues: ["red"] },
    { code: "fr", name: "フランス", hues: ["blue", "red"] },
    { code: "it", name: "イタリア", hues: ["green", "red"] },
    { code: "de", name: "ドイツ", hues: ["red", "yellow"] },
    { code: "se", name: "スウェーデン", hues: ["blue", "yellow"] },
    { code: "br", name: "ブラジル", hues: ["green", "blue"] },
    { code: "ua", name: "ウクライナ", hues: ["blue", "yellow"] },
    { code: "be", name: "ベルギー", hues: ["yellow", "red"] },
    { code: "ie", name: "アイルランド", hues: ["green", "orange"] },
    { code: "nl", name: "オランダ", hues: ["red", "blue"] },
    { code: "es", name: "スペイン", hues: ["red", "yellow"] },
    { code: "in", name: "インド", hues: ["orange", "green"] },
    { code: "ca", name: "カナダ", hues: ["red"] },
    { code: "ch", name: "スイス", hues: ["red"] },
    { code: "dk", name: "デンマーク", hues: ["red"] },
    { code: "fi", name: "フィンランド", hues: ["blue"] },
    { code: "no", name: "ノルウェー", hues: ["red", "blue"] },
    { code: "pl", name: "ポーランド", hues: ["red"] },
    { code: "at", name: "オーストリア", hues: ["red"] },
    { code: "hu", name: "ハンガリー", hues: ["red", "green"] },
    { code: "ro", name: "ルーマニア", hues: ["blue", "red"] },
    { code: "co", name: "コロンビア", hues: ["blue", "red"] },
    { code: "ar", name: "アルゼンチン", hues: ["blue"] },
    { code: "vn", name: "ベトナム", hues: ["red"] },
    { code: "bd", name: "バングラデシュ", hues: ["green", "red"] },
    { code: "kr", name: "韓国", hues: ["red", "blue"] },
    { code: "cn", name: "中国", hues: ["red"] },
    { code: "tw", name: "台湾", hues: ["blue", "red"] },
    { code: "th", name: "タイ", hues: ["red"] },
    { code: "id", name: "インドネシア", hues: ["red"] },
    { code: "ph", name: "フィリピン", hues: ["blue", "red"] },
    { code: "my", name: "マレーシア", hues: ["blue", "red"] },
    { code: "sg", name: "シンガポール", hues: ["red"] },
    { code: "pk", name: "パキスタン", hues: ["green"] },
    { code: "lk", name: "スリランカ", hues: ["cyan", "orange", "red"] },
    { code: "mn", name: "モンゴル", hues: ["red", "blue"] },
    { code: "kz", name: "カザフスタン", hues: ["cyan"] },
    { code: "tr", name: "トルコ", hues: ["red"] },
    { code: "sa", name: "サウジアラビア", hues: ["green"] },
    { code: "ae", name: "アラブ首長国連邦", hues: ["red", "green"] },
    { code: "il", name: "イスラエル", hues: ["blue"] },
    { code: "ir", name: "イラン", hues: ["green", "red"] },
    { code: "eg", name: "エジプト", hues: ["red"] },
    { code: "za", name: "南アフリカ", hues: ["green", "red", "blue"] },
    { code: "ke", name: "ケニア", hues: ["red", "green"] },
    { code: "ng", name: "ナイジェリア", hues: ["green"] },
    { code: "gh", name: "ガーナ", hues: ["red", "yellow", "green"] },
    { code: "ma", name: "モロッコ", hues: ["red"] },
    { code: "dz", name: "アルジェリア", hues: ["green", "red"] },
    { code: "tn", name: "チュニジア", hues: ["red"] },
    { code: "et", name: "エチオピア", hues: ["green", "yellow", "red"] },
    { code: "cm", name: "カメルーン", hues: ["cyan", "red", "yellow"] },
    { code: "sn", name: "セネガル", hues: ["green", "red"] },
    { code: "gb", name: "イギリス", hues: ["blue", "red"] },
    { code: "pt", name: "ポルトガル", hues: ["green", "red"] },
    { code: "cz", name: "チェコ", hues: ["blue", "red"] },
    { code: "is", name: "アイスランド", hues: ["blue", "red"] },
    { code: "gr", name: "ギリシャ", hues: ["blue"] },
    { code: "hr", name: "クロアチア", hues: ["red", "blue"] },
    { code: "rs", name: "セルビア", hues: ["red", "blue"] },
    { code: "bg", name: "ブルガリア", hues: ["green", "red"] },
    { code: "sk", name: "スロバキア", hues: ["red", "blue"] },
    { code: "ee", name: "エストニア", hues: ["blue"] },
    { code: "lv", name: "ラトビア", hues: ["red"] },
    { code: "lt", name: "リトアニア", hues: ["yellow", "green", "red"] },
    { code: "us", name: "アメリカ合衆国", hues: ["blue", "red"] },
    { code: "mx", name: "メキシコ", hues: ["green", "red"] },
    { code: "cl", name: "チリ", hues: ["blue", "red"] },
    { code: "pe", name: "ペルー", hues: ["red"] },
    { code: "ve", name: "ベネズエラ", hues: ["yellow", "blue", "red"] },
    { code: "uy", name: "ウルグアイ", hues: ["blue"] },
    { code: "ec", name: "エクアドル", hues: ["blue", "red"] },
    { code: "bo", name: "ボリビア", hues: ["red", "green"] },
    { code: "cu", name: "キューバ", hues: ["blue", "red"] },
    { code: "jm", name: "ジャマイカ", hues: ["yellow", "green"] },
    { code: "au", name: "オーストラリア", hues: ["blue", "red"] },
    { code: "nz", name: "ニュージーランド", hues: ["red", "blue"] },
    { code: "fj", name: "フィジー", hues: ["red", "cyan"] },
    { code: "pg", name: "パプアニューギニア", hues: ["red", "yellow"] },
    { code: "np", name: "ネパール", hues: ["red"] },
  ];

  const dataCache = new Map();

  function getLocalFlagUrl(code) {
    const cc = String(code).toLowerCase();
    return `assets/flags/${cc}.svg`;
  }

  function getFlagSvgUrls(code) {
    const cc = String(code).toLowerCase();
    return [
      getLocalFlagUrl(cc),
      `https://cdn.jsdelivr.net/npm/flag-icons@7.6.0/flags/4x3/${cc}.svg`,
      `https://flagcdn.com/${cc}.svg`,
    ];
  }

  function svgTextToImage(svgText) {
    return new Promise((resolve, reject) => {
      const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
      const objectUrl = URL.createObjectURL(blob);
      const img = new Image();

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Failed to decode SVG image"));
      };
      img.src = objectUrl;
    });
  }

  async function fetchAndDecodeFlag(code) {
    const urls = getFlagSvgUrls(code);
    let lastError = null;

    for (const url of urls) {
      try {
        const isExternal = /^https?:\/\//i.test(url);
        const res = isExternal ? await fetch(url, { mode: "cors" }) : await fetch(url);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} for ${url}`);
        }
        const svgText = await res.text();
        const img = await svgTextToImage(svgText);
        return { img, svgText };
      } catch (err) {
        lastError = err;
      }
    }

    throw lastError || new Error(`Failed to load flag SVG: ${code}`);
  }

  function loadFlagSvgData(code) {
    const cc = String(code).toLowerCase();
    if (dataCache.has(cc)) {
      return dataCache.get(cc);
    }

    const promise = fetchAndDecodeFlag(cc).catch((err) => {
      dataCache.delete(cc);
      throw err;
    });
    dataCache.set(cc, promise);
    return promise;
  }

  function loadFlagSvgImage(code) {
    return loadFlagSvgData(code).then((d) => d.img);
  }

  function countryCodeToEmoji(code) {
    const cc = String(code || "").trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(cc)) return "🏳️";
    return String.fromCodePoint(
      0x1f1e6 + cc.charCodeAt(0) - 65,
      0x1f1e6 + cc.charCodeAt(1) - 65
    );
  }

  const NAMED_COLORS = {
    black: [0, 0, 0],
    white: [255, 255, 255],
    red: [255, 0, 0],
    green: [0, 128, 0],
    blue: [0, 0, 255],
    yellow: [255, 255, 0],
    gold: [255, 215, 0],
    orange: [255, 165, 0],
    purple: [128, 0, 128],
    cyan: [0, 255, 255],
    aqua: [0, 255, 255],
    lime: [0, 255, 0],
    navy: [0, 0, 128],
    maroon: [128, 0, 0],
    olive: [128, 128, 0],
    teal: [0, 128, 128],
    silver: [192, 192, 192],
    gray: [128, 128, 128],
    grey: [128, 128, 128],
    fuchsia: [255, 0, 255],
    crimson: [220, 20, 60],
    darkred: [139, 0, 0],
    darkgreen: [0, 100, 0],
    darkblue: [0, 0, 139],
  };

  function parseCssColor(raw) {
    if (!raw) return null;
    const s = String(raw).trim().toLowerCase();
    if (!s || s === "none" || s === "transparent" || s === "currentcolor" || s.startsWith("url(")) {
      return null;
    }
    if (/^#[0-9a-f]{6}$/.test(s)) {
      return {
        r: parseInt(s.slice(1, 3), 16),
        g: parseInt(s.slice(3, 5), 16),
        b: parseInt(s.slice(5, 7), 16),
      };
    }
    if (/^#[0-9a-f]{3}$/.test(s)) {
      return {
        r: parseInt(s[1] + s[1], 16),
        g: parseInt(s[2] + s[2], 16),
        b: parseInt(s[3] + s[3], 16),
      };
    }
    const rgbMatch = s.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/);
    if (rgbMatch) {
      return {
        r: Math.min(255, Math.max(0, Number(rgbMatch[1]))),
        g: Math.min(255, Math.max(0, Number(rgbMatch[2]))),
        b: Math.min(255, Math.max(0, Number(rgbMatch[3]))),
      };
    }
    const named = NAMED_COLORS[s];
    if (named) {
      return { r: named[0], g: named[1], b: named[2] };
    }
    return null;
  }

  function rgbToHexStr(rgb) {
    const h = (n) => Math.min(255, Math.max(0, Math.round(n))).toString(16).padStart(2, "0");
    return `#${h(rgb.r)}${h(rgb.g)}${h(rgb.b)}`;
  }

  function recolorFlagSvg(svgText, targetRgb, guessRgb) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgText, "image/svg+xml");
    const svgRoot = doc.documentElement;
    if (!svgRoot || svgRoot.tagName.toLowerCase() !== "svg") {
      return { svgText, replacedCount: 0, minDist: Infinity };
    }

    const colorDist = (a, b) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
    const props = ["fill", "stroke", "stop-color"];
    let minDist = Infinity;
    let bestRgb = null;

    const elements = [svgRoot, ...svgRoot.querySelectorAll("*")];
    for (const el of elements) {
      for (const prop of props) {
        const parsedAttr = parseCssColor(el.getAttribute(prop));
        if (parsedAttr) {
          const d = colorDist(parsedAttr, targetRgb);
          if (d < minDist) {
            minDist = d;
            bestRgb = parsedAttr;
          }
        }
      }
      const styleAttr = el.getAttribute("style");
      if (styleAttr) {
        for (const decl of styleAttr.split(";")) {
          const colon = decl.indexOf(":");
          if (colon < 0) continue;
          const k = decl.slice(0, colon).trim().toLowerCase();
          if (!props.includes(k)) continue;
          const v = decl.slice(colon + 1).trim();
          const parsedStyle = parseCssColor(v);
          if (parsedStyle) {
            const d = colorDist(parsedStyle, targetRgb);
            if (d < minDist) {
              minDist = d;
              bestRgb = parsedStyle;
            }
          }
        }
      }
    }

    if (!bestRgb || minDist > 42) {
      return { svgText, replacedCount: 0, minDist };
    }

    const guessHex = rgbToHexStr(guessRgb);
    const shouldReplace = (c) =>
      colorDist(c, bestRgb) <= 10 || colorDist(c, targetRgb) <= 18;
    let replacedCount = 0;

    for (const el of elements) {
      for (const prop of props) {
        const parsedAttr = parseCssColor(el.getAttribute(prop));
        if (parsedAttr && shouldReplace(parsedAttr)) {
          el.setAttribute(prop, guessHex);
          replacedCount++;
        }
      }
      const styleAttr = el.getAttribute("style");
      if (styleAttr) {
        let modified = false;
        const nextDecls = styleAttr.split(";").map((decl) => {
          const colon = decl.indexOf(":");
          if (colon < 0) return decl;
          const k = decl.slice(0, colon).trim().toLowerCase();
          if (!props.includes(k)) return decl;
          const v = decl.slice(colon + 1).trim();
          const parsedStyle = parseCssColor(v);
          if (parsedStyle && shouldReplace(parsedStyle)) {
            modified = true;
            replacedCount++;
            return `${decl.slice(0, colon)}: ${guessHex}`;
          }
          return decl;
        });
        if (modified) {
          el.setAttribute("style", nextDecls.join(";"));
        }
      }
    }

    const serialized = new XMLSerializer().serializeToString(svgRoot);
    return { svgText: serialized, replacedCount, minDist };
  }

  function rgbToOklab(r, g, b) {
    const toLinear = (c) => {
      const v = c / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    const lr = toLinear(r);
    const lg = toLinear(g);
    const lb = toLinear(b);

    const l = Math.cbrt(
      0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb
    );
    const m = Math.cbrt(
      0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb
    );
    const s = Math.cbrt(
      0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb
    );

    return {
      L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    };
  }

  function isValidTargetColor(r, g, b) {
    const lab = rgbToOklab(r, g, b);
    const C = Math.hypot(lab.a, lab.b);
    return C >= 0.065 && lab.L >= 0.15 && lab.L <= 0.90;
  }

  function isValidPinColor(r, g, b) {
    return isValidTargetColor(r, g, b);
  }

  function classifyHue(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const mx = Math.max(rn, gn, bn);
    const mn = Math.min(rn, gn, bn);
    const df = mx - mn;

    let h = 0;
    if (df !== 0) {
      if (mx === rn) {
        h = (60 * ((gn - bn) / df) + 360) % 360;
      } else if (mx === gn) {
        h = (60 * ((bn - rn) / df) + 120) % 360;
      } else {
        h = (60 * ((rn - gn) / df) + 240) % 360;
      }
    }

    if (h < 15 || h >= 345) return "red";
    if (h < 40) return "orange";
    if (h < 70) return "yellow";
    if (h < 165) return "green";
    if (h < 205) return "cyan";
    if (h < 260) return "blue";
    return "purple";
  }

  function findValidPin(
    imageData,
    w,
    h,
    preferredHue = null,
    rng = Math.random,
    excludedHues = null
  ) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const data = imageData.data;
    const margin = 24;
    const step = 10;
    const radii = [10, 5, 2];

    for (const radius of radii) {
      const buckets = new Map();

      for (let py = margin; py <= h - margin; py += step) {
        for (let px = margin; px <= w - margin; px += step) {
          const idx = (py * w + px) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];

          if (a !== 255 || !isValidTargetColor(r, g, b)) continue;

          let uniform = true;
          for (let dy = -radius; dy <= radius; dy += 2) {
            const ny = py + dy;
            if (ny < 0 || ny >= h) {
              uniform = false;
              break;
            }
            for (let dx = -radius; dx <= radius; dx += 2) {
              const nx = px + dx;
              if (nx < 0 || nx >= w) {
                uniform = false;
                break;
              }
              const nIdx = (ny * w + nx) * 4;
              if (
                data[nIdx + 3] !== 255 ||
                Math.abs(data[nIdx] - r) > 4 ||
                Math.abs(data[nIdx + 1] - g) > 4 ||
                Math.abs(data[nIdx + 2] - b) > 4
              ) {
                uniform = false;
                break;
              }
            }
            if (!uniform) break;
          }

          if (!uniform) continue;

          const key = `${Math.round(r / 20)},${Math.round(g / 20)},${Math.round(b / 20)}`;
          if (!buckets.has(key)) {
            buckets.set(key, []);
          }
          buckets.get(key).push({ px, py, r, g, b });
        }
      }

      if (buckets.size > 0) {
        const allBuckets = Array.from(buckets.values());
        let totalValidPoints = 0;
        for (const bkt of allBuckets) {
          totalValidPoints += bkt.length;
        }
        const minPoints = Math.max(10, Math.floor(totalValidPoints * 0.03));
        const significantBuckets = allBuckets.filter(
          (bkt) => bkt.length >= minPoints
        );
        const candidateBuckets =
          significantBuckets.length > 0 ? significantBuckets : allBuckets;

        let pool = candidateBuckets;
        if (preferredHue) {
          const matching = candidateBuckets.filter((bkt) => {
            const sample = bkt[0];
            return classifyHue(sample.r, sample.g, sample.b) === preferredHue;
          });
          if (matching.length > 0) {
            pool = matching;
          }
        } else if (excludedHues) {
          const excludedSet = new Set(excludedHues);
          if (excludedSet.size > 0) {
            const nonExcluded = candidateBuckets.filter((bkt) => {
              const sample = bkt[0];
              return !excludedSet.has(classifyHue(sample.r, sample.g, sample.b));
            });
            if (nonExcluded.length > 0) {
              pool = nonExcluded;
            }
          }
        }

        const chosenBucket = pool[Math.floor(rand() * pool.length)];
        const chosen =
          chosenBucket[Math.floor(rand() * chosenBucket.length)];

        return {
          x: chosen.px / w,
          y: chosen.py / h,
          px: chosen.px,
          py: chosen.py,
          rgb: { r: chosen.r, g: chosen.g, b: chosen.b },
          hue: classifyHue(chosen.r, chosen.g, chosen.b),
        };
      }
    }

    return null;
  }

  function shuffleFisherYates(items, rng = Math.random) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const arr = Array.isArray(items) ? items.slice() : [];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getUniqueCountryPool(flags = FLAGS) {
    const byCode = new Map();
    for (const flag of Array.isArray(flags) ? flags : []) {
      if (!flag || !flag.code) continue;
      const cc = String(flag.code).toLowerCase();
      if (!byCode.has(cc)) {
        byCode.set(cc, { ...flag, code: cc });
      }
    }
    return Array.from(byCode.values());
  }

  const exportsObj = {
    FLAGS,
    getFlagSvgUrls,
    loadFlagSvgData,
    loadFlagSvgImage,
    svgTextToImage,
    countryCodeToEmoji,
    recolorFlagSvg,
    rgbToOklab,
    isValidTargetColor,
    isValidPinColor,
    classifyHue,
    findValidPin,
    shuffleFisherYates,
    getUniqueCountryPool,
  };

  window.IroGuesserFlags = Object.assign(window.IroGuesserFlags || {}, exportsObj);
  window.FlagColorGame = Object.assign(window.FlagColorGame || {}, exportsObj);
})();
