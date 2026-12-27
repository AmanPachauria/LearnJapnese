// Builds data-n5.js ... data-n2.js from the JLPT source lists + tools/hindi/*.txt
// Usage: node tools/build-data.js
const fs = require("fs");
const path = require("path");

const saved = path.join(__dirname, "source");
const src = process.argv[2] || saved;
const root = path.join(__dirname, "..");
const hindiDir = path.join(__dirname, "hindi");

// Corrections where the source entry or the dictionary match is wrong or ambiguous
const OVERRIDES = {
  "n5-44": { e: "いい", k: "いい", pos: ["adj-i"] },
  "n5-264": { pos: ["adj-pn"] },
  "n5-378": { pos: ["adj-na"] },
  "n5-466": { pos: ["adj-pn"] },
  "n5-625": { pos: ["adv"] },
  "n5-685": { pos: ["adv"] },
  "n4-77": { pos: ["adv"] },
  "n4-299": { pos: ["n"] },
  "n4-434": { e: "お金持ち", k: "おかねもち", pos: ["n"] },
  "n4-448": { e: "固い", k: "かたい", pos: ["adj-i"] },
  "n4-511": { pos: ["int"] },
  "n3-478": { e: "得る", k: "える", pos: ["v1"] },
  "n3-798": { pos: ["n"] },
  "n3-1353": { k: "ほか", pos: ["n"] },
  "n3-1417": { pos: ["adv"] },
  "n2-771": { pos: ["v5r"] },
  "n5-110": { e: "叔父さん", k: "おじさん", pos: ["n"] },
  "n5-120": { pos: ["n"] },
  "n5-141": { pos: ["n"] },
  "n5-495": { pos: ["pn"] },
  "n5-682": { pos: ["adv"] },
  "n5-697": { e: "ラジカセ", k: "ラジカセ", pos: ["n"] },
  "n4-152": { pos: ["exp"] },
  "n4-611": { e: "真ん中", k: "まんなか", pos: ["n"] },
  "n3-519": { pos: ["n"] },
  "n3-645": { pos: ["n"] },
  "n3-1144": { pos: ["n"] },
  "n3-1414": { pos: ["adv"] },
  "n2-183": { pos: ["adv"] },
  "n2-190": { pos: ["exp"] },
  "n2-244": { pos: ["n"] },
  "n2-326": { pos: ["n"] },
  "n2-479": { pos: ["n"] },
  "n2-715": { pos: ["adv"] },
  "n2-1274": { e: "なだらか", k: "なだらか", pos: ["adj-na"] },
  "n2-1363": { pos: ["n"] },
  "n2-1483": { e: "蒸す", k: "むす", pos: ["v5s"] },
  "n2-1576": { pos: ["adj-pn"] },
  "n2-1643": { pos: ["n"] },
  "n2-1712": { pos: ["adv"] }
};

// The dictionary is only needed the first time; found word types are kept in tools/source
const dictFile = fs.readdirSync(src).find((f) => /^jmdict-eng.*\.json$/.test(f));
const dict = dictFile ? JSON.parse(fs.readFileSync(path.join(src, dictFile), "utf8")) : { words: [] };
const index = new Map();
function addIndex(key, word) {
  if (!index.has(key)) index.set(key, []);
  index.get(key).push(word);
}
for (const w of dict.words) {
  for (const r of w.kana) {
    addIndex(`${r.text}|${r.text}`, w);
    for (const k of w.kanji) addIndex(`${k.text}|${r.text}`, w);
  }
}
function lookup(e, k) {
  const c = index.get(`${e}|${k}`) || [];
  const hit = c.find((w) => [...w.kanji, ...w.kana].some((x) => x.common)) || c[0];
  return hit ? hit.sense[0].partOfSpeech : [];
}

function clean(text) {
  return text
    .split(/[;；、]/)[0]
    .replace(/[(（][^)）]*[)）]/g, "")
    .trim()
    .replace(/^[～〜\s]+|[～〜\s]+$/g, "")
    .split(/\s+/)[0];
}

const GODAN = { う: "い", く: "き", ぐ: "ぎ", す: "し", つ: "ち", ぬ: "に", ぶ: "び", む: "み", る: "り" };

function verbStem(text, tag) {
  if (tag === "vk") return text.replace(/くる$/, "き").replace(/来る$/, "来");
  if (tag === "vz") return text.replace(/ずる$/, "じ");
  if (/^vs-/.test(tag)) return text.replace(/する$/, "し").replace(/る$/, "");
  if (/^v1/.test(tag)) return text.slice(0, -1);
  if (tag === "v5aru") return text.slice(0, -1) + "い";
  return text.slice(0, -1) + GODAN[text.slice(-1)];
}

function classify(pos) {
  const verb = pos.find((p) => /^v(1|5|k|z|s-)/.test(p));
  if (verb) return ["v", verb];
  const p = pos[0] || "";
  if (p === "adj-i") return ["i"];
  if (p === "adj-na") return ["a"];
  if (p === "pn") return ["p"];
  if (p === "adj-pn") return ["d"];
  if (/^adv/.test(p) || p === "adj-t") return ["r"];
  if (p === "vs" && pos.some((x) => /^adv/.test(x))) return ["r"];
  if (p === "conj" || p === "prt") return ["c"];
  if (p === "int" || p === "exp") return ["e"];
  if (p === "num") return ["m"];
  if (/suf|pref|ctr/.test(p) && !p.startsWith("n-suf/")) return ["x"];
  return p ? ["n"] : [""];
}

// --- Priority: most used words first ---
// Score = number of YouTube channels where the word is spoken (TUBELEX), or a hand-set band.
const FREQ = JSON.parse(fs.readFileSync(path.join(saved, "frequency.json"), "utf8"));
const BANDS = [0, 15000, 9000, 4500, 2000, 700, 150];
const MANUAL = new Map();
for (const line of fs.readFileSync(path.join(__dirname, "priority.txt"), "utf8").split(/\r?\n/)) {
  const m = line.match(/^(n\d) (\d): (.+)$/);
  if (m) for (const n of m[3].trim().split(/\s+/)) MANUAL.set(`${m[1]}-${n}`, BANDS[m[2]]);
}
const SAME_POS = {
  v: /^動詞/, i: /^形容詞/, d: /^(連体詞|感動詞)/, e: /^(感動詞|副詞)/, c: /^(接続詞|助)/, x: /^(接|助|名詞.*助数詞)/,
  r: /^(副詞|名詞|形状詞|形容詞)/, n: /^(名詞|代名詞|形状詞|接尾|副詞|連体詞)/, p: /^(代名詞|名詞)/, a: /^(形状詞|名詞|副詞)/, m: /^(名詞|NUM)/
};
const mismatched = [];
const rareReadings = [];
const mainReading = new Map(); // spelling -> { level, k } from the easiest level it appears in
function priority(id, type, e0, e, k) {
  const level = id.slice(0, 2);
  const main = mainReading.get(e);
  if (!main && type !== "x") mainReading.set(e, { level, k });
  if (MANUAL.has(id)) return MANUAL.get(id);
  let score = spokenScore(id, type, e0, e);
  // Prefixes, suffixes and counters go below full words of similar frequency
  if (type === "x") score *= 0.4;
  // The list counts spellings, so a second reading (今日 = こんにち) must not borrow the main one's score
  else if (main && main.level !== level && main.k !== k) {
    rareReadings.push(`${id} ${e}[${k}] main [${main.k}]`);
    score *= 0.15;
  }
  return score;
}
function spokenScore(id, type, e0, e) {
  const forms = new Set([e, ...e0.split(/[;；、]/).map(clean)]);
  const hits = [...forms].flatMap((f) => FREQ[f] || []);
  const good = hits.filter((h) => SAME_POS[type].test(h[1]));
  if (good.length) return Math.max(...good.map((h) => h[0]));
  // Same spelling but a different kind of word: count it for less
  if (hits.length) {
    const best = hits.sort((a, b) => b[0] - a[0])[0];
    mismatched.push(`${id} ${e} ${type}/${best[1]} ${best[0]}`);
    return best[0] * 0.25;
  }
  problems.push(`${id}: no priority for ${e}`);
  return 0;
}

const problems = [];
for (const level of ["n5", "n4", "n3", "n2"]) {
  const words = JSON.parse(fs.readFileSync(path.join(src, `${level}.json`), "utf8"));
  const hindi = new Map();
  for (const f of fs.readdirSync(hindiDir).filter((x) => x.startsWith(`${level}-`))) {
    for (const line of fs.readFileSync(path.join(hindiDir, f), "utf8").split(/\r?\n/)) {
      if (!line.trim()) continue;
      const at = line.indexOf("|");
      const num = Number(line.slice(0, at));
      if (hindi.has(num)) problems.push(`${level}-${num}: duplicate Hindi`);
      hindi.set(num, line.slice(at + 1).trim());
    }
  }
  if (hindi.size !== words.length) problems.push(`${level}: ${words.length} words, ${hindi.size} Hindi lines`);

  const unknown = [];
  const rows = words.map((w, i) => {
    const h = hindi.get(i + 1);
    if (!h) problems.push(`${w.id}: missing Hindi`);
    let e0 = w.e;
    let k0 = w.k;
    // One source row has its kanji and kana columns swapped
    if (/[\u4e00-\u9fff]/.test(k0) && !/[\u4e00-\u9fff]/.test(e0)) [e0, k0] = [k0, e0];
    const affix = /^[～〜]|[～〜]$/.test(e0.trim());
    const o = OVERRIDES[w.id] || {};
    let e = o.e || clean(e0);
    let k = o.k || clean(k0);
    // Source adds する to the reading of some plain nouns
    if (/する$/.test(k) && !/る$/.test(e) && k.length > 2) k = k.slice(0, -2);
    let pos = o.pos || (w.pos.length ? w.pos : lookup(e, k));
    if (!pos.length && /する$/.test(e)) pos = ["vs-i"];
    let [type, tag] = classify(pos);
    // Attached words such as ～続ける still conjugate; other affixes do not
    if (affix && !o.pos && type !== "v") type = "x";
    if (type === "v" && !/[うくぐすつぬぶむる]$/.test(k)) type = affix ? "x" : "e";
    if (type === "n" && pos.some((x) => /^v[1245kz]/.test(x))) problems.push(`${w.id}: verb treated as noun ${e}`);
    w.pos = pos;
    if (!type) {
      unknown.push(`${w.id} ${e}`);
      type = /[(（]かん[)）]/.test(e0) || /(ました|ません|ください|で|ね)$/.test(e) ? "e" : /な$/.test(e) ? "a" : "n";
      if (type === "a") [e, k] = [e.replace(/な$/, ""), k.replace(/な$/, "")];
    }
    const score = priority(w.id, type, e0, e, k);
    const baseE = e;
    const baseK = k;
    if (type === "v") [e, k] = [verbStem(e, tag), verbStem(k, tag)];
    if (type === "i") {
      if (!/い$/.test(e) || !/い$/.test(k)) problems.push(`${w.id}: bad い-adjective ${e}/${k}`);
      [e, k] = [e.slice(0, -1), k.slice(0, -1)];
    }
    if (!e || !k || /undefined/.test(e + k)) problems.push(`${w.id}: bad form ${e}/${k}`);
    const english = w.m.replace(/&nbsp;/g, " ").replace(/\s+/g, " ").replace(/[\s,;]+$/, "");
    const row = type === "v" ? [type, h, english, e, k, i + 1, baseE, baseK] : [type, h, english, e, k, i + 1];
    return { score, row };
  })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.row);

  if (src !== saved) {
    fs.mkdirSync(saved, { recursive: true });
    fs.writeFileSync(path.join(saved, `${level}.json`), JSON.stringify(words, null, 1));
  }

  const L = level.toUpperCase();
  fs.writeFileSync(
    path.join(root, `data-${level}.js`),
    `// Generated by tools/build-data.js - edit tools/hindi/*.txt instead\nwindow.JLPT_DATA.${L} = window.JLPTBuilder.expand("${level}", [\n` +
      rows.map((r) => JSON.stringify(r)).join(",\n") +
      "\n]);\n"
  );
  console.log(L, rows.length, "words; defaulted type:", unknown.length, unknown.join(", "));
}
if (process.env.DEBUG_PRIORITY) console.log("POS MISMATCH\n" + mismatched.join("\n") + "\nRARE READINGS\n" + rareReadings.join("\n"));
if (problems.length) {
  console.error("PROBLEMS\n" + problems.join("\n"));
  process.exit(1);
}
