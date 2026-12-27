// Hinglish (Roman Hindi) -> Devanagari converter, like romaji.js for Japanese.
// Type "khana" and it becomes खाना. While typing, a trailing consonant with no
// vowel yet stays Roman (k, kh, ...n) until the next letter decides it; on
// flush (blur / Check / space) it becomes a proper letter.
// Completed words are looked up in the site's own Hindi vocabulary first, so
// "kamra" -> कमरा and "samajh" -> समझ instead of a mechanical transliteration.
(function (global) {
  const HALANT = "्";

  const CONS = {
    kh: "ख", k: "क", q: "क़", gh: "घ", g: "ग", ng: "ङ",
    chh: "छ", ch: "च", jh: "झ", j: "ज", z: "ज़",
    th: "थ", t: "त", dh: "ध", d: "द", n: "न",
    ph: "फ", f: "फ", p: "प", bh: "भ", b: "ब", m: "म",
    y: "य", r: "र", l: "ल", v: "व", w: "व",
    sh: "श", s: "स", h: "ह", x: "क्स"
  };
  const CONS_TOKENS = ["chh", "kh", "gh", "ng", "ch", "jh", "th", "dh", "ph", "bh", "sh", "gy"];
  const VOWELS = ["aa", "ee", "ii", "oo", "uu", "ai", "au", "ou", "a", "i", "u", "e", "o"];
  const MATRA = {
    a: "ा", aa: "ा", i: "ि", ee: "ी", ii: "ी", u: "ु", oo: "ू", uu: "ू",
    e: "े", ai: "ै", o: "ो", au: "ौ", ou: "ौ"
  };
  const INDEPENDENT = {
    a: "अ", aa: "आ", i: "इ", ee: "ई", ii: "ई", u: "उ", oo: "ऊ", uu: "ऊ",
    e: "ए", ai: "ऐ", o: "ओ", au: "औ", ou: "औ"
  };

  function tokenize(word) {
    const units = [];
    let i = 0;
    while (i < word.length) {
      const rest = word.slice(i);
      const vowel = VOWELS.find((v) => rest.startsWith(v));
      if (vowel) {
        units.push({ type: "v", text: vowel, start: i });
        i += vowel.length;
        continue;
      }
      const cons = CONS_TOKENS.find((c) => rest.startsWith(c));
      if (cons) {
        units.push({ type: "c", text: cons, start: i });
        i += cons.length;
        continue;
      }
      units.push({ type: "c", text: word[i], start: i });
      i += 1;
    }
    return units;
  }

  // Mechanical transliteration of one Roman word (no dictionary)
  function translitWord(word) {
    let out = "";
    let pending = [];
    for (const u of tokenize(word)) {
      if (u.type === "c") {
        pending.push(CONS[u.text] || CONS[u.text[0]] || u.text);
      } else if (pending.length === 0) {
        out += INDEPENDENT[u.text];
      } else {
        out += pending.slice(0, -1).map((c) => c + HALANT).join("");
        out += pending[pending.length - 1] + MATRA[u.text];
        pending = [];
      }
    }
    if (pending.length) {
      out += pending.slice(0, -1).map((c) => c + HALANT).join("");
      out += pending[pending.length - 1];
    }
    return out;
  }

  // --- Devanagari -> Roman (for dictionary matching, search and checking) ---
  const DEV_VOWEL = {
    "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo", "ऋ": "ri",
    "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au"
  };
  const DEV_MATRA = {
    "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri",
    "े": "e", "ै": "ai", "ो": "o", "ौ": "au"
  };
  const DEV_CONS = {
    "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ng",
    "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "ny",
    "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n",
    "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
    "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m",
    "य": "y", "र": "r", "ल": "l", "व": "v", "श": "sh", "ष": "sh", "स": "s", "ह": "h"
  };
  const NUKTA_MAP = { "ज": "z", "फ": "f", "क": "q", "ड": "r", "ढ": "rh" };

  function toRoman(text) {
    const chars = Array.from(String(text || ""));
    let out = "";
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (DEV_VOWEL[ch]) { out += DEV_VOWEL[ch]; continue; }
      if (DEV_MATRA[ch]) { out += DEV_MATRA[ch]; continue; }
      if (DEV_CONS[ch]) {
        let base = DEV_CONS[ch];
        if (chars[i + 1] === "़") { base = NUKTA_MAP[ch] || base; i++; }
        const next = chars[i + 1] || "";
        if (next === HALANT) { out += base; i++; }
        else if (DEV_MATRA[next]) { out += base + DEV_MATRA[next]; i++; }
        else out += base + "a";
        // anusvara / chandrabindu / visarga after this syllable
        const sign = chars[i + 1] || "";
        if (sign === "ं" || sign === "ँ") { out += "n"; i++; }
        else if (sign === "ः") { out += "h"; i++; }
        continue;
      }
      if (ch === "ं" || ch === "ँ") { out += "n"; continue; }
      if (ch === "ः") { out += "h"; continue; }
      out += ch;
    }
    return out.toLowerCase();
  }

  // Collapse spelling variants: khaana/khana, paani/pani, ph/f, w/v, z/j ...
  function baseFuzzy(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/['’`]/g, "")
      .replace(/aa/g, "a")
      .replace(/ee|ii/g, "i")
      .replace(/oo|uu/g, "u")
      .replace(/ou/g, "au")
      .replace(/ph/g, "f")
      .replace(/w/g, "v")
      .replace(/z/g, "j")
      .replace(/q/g, "k")
      .replace(/x/g, "ks")
      .trim()
      .replace(/\s+/g, " ");
  }

  // Hinglish writers drop the inherent "a": kamra (कमरा), samajh (समझ),
  // aadmi (आदमी), karna (करना). Removing it on both sides makes them match.
  function fuzzyKey(text) {
    return baseFuzzy(text).replace(/(?<=[bcdfghjklmnpqrstvwxyz])a(?=[bcdfghjklmnpqrstvwxyz\s]|$)/g, "").trim();
  }

  function levenshtein(a, b) {
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }

  // --- Vocabulary from the site's Hindi meanings (for correct spellings) ---
  let vocab = null;
  function buildVocab() {
    const counts = new Map();
    const data = global.JLPT_DATA || {};
    for (const level of Object.keys(data)) {
      for (const w of data[level] || []) {
        const clean = String(w.hindi || "").replace(/\([^)]*\)/g, " ");
        for (const tok of clean.split(/[\s/,;।.!?]+/)) {
          if (tok && /[\u0900-\u097F]/.test(tok)) counts.set(tok, (counts.get(tok) || 0) + 1);
        }
      }
    }
    const map = new Map();
    for (const [word, count] of counts) {
      const key = fuzzyKey(toRoman(word));
      if (!key) continue;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push({ word, count });
    }
    for (const list of map.values()) list.sort((a, b) => b.count - a.count || a.word.length - b.word.length);
    vocab = map;
    return vocab;
  }

  function dictionaryWord(romanWord) {
    const data = global.JLPT_DATA || {};
    if (!vocab && (data.N5 || []).length) buildVocab();
    if (!vocab) return null;
    const hits = vocab.get(fuzzyKey(romanWord));
    if (!hits || !hits.length) return null;
    if (hits.length === 1) return hits[0].word;
    // Several words share a skeleton (खाना/कहना): pick the closest spelling
    const ub = baseFuzzy(romanWord);
    let best = hits[0];
    let bestScore = Infinity;
    for (const h of hits) {
      const d = levenshtein(ub, baseFuzzy(toRoman(h.word)));
      if (d < bestScore) { bestScore = d; best = h; }
    }
    return best.word;
  }

  function convertWord(word, flush) {
    const plain = word.replace(/['’]/g, "");
    if (!plain) return "";
    if (flush) return dictionaryWord(plain) || translitWord(plain);
    // Not finished: convert up to the last vowel, keep the rest as Roman
    const units = tokenize(plain);
    let lastVowelEnd = 0;
    for (const u of units) if (u.type === "v") lastVowelEnd = u.start + u.text.length;
    if (!lastVowelEnd) return word;
    return translitWord(plain.slice(0, lastVowelEnd)) + plain.slice(lastVowelEnd);
  }

  function toDevanagari(input, flush) {
    const s = String(input || "");
    let out = "";
    let token = "";
    const flushToken = (isEnd) => {
      if (!token) return;
      out += convertWord(token, flush || !isEnd);
      token = "";
    };
    for (const ch of s) {
      if (/[a-zA-Z']/.test(ch)) {
        token += ch;
      } else {
        flushToken(false);
        out += ch;
      }
    }
    flushToken(true);
    return out;
  }

  global.HindiHelper = { toDevanagari, toRoman, fuzzyKey, baseFuzzy, levenshtein, translitWord };
})(window);
