// Common kanji test: picks test words for each kanji and checks English answers.
(function (global) {
  const KANJI_RE = /[\u4e00-\u9fff]/;

  function kanjiChars(text) {
    return [...new Set([...(text || "")].filter((ch) => KANJI_RE.test(ch)))];
  }

  function allWords() {
    const data = global.JLPT_DATA || {};
    return []
      .concat(data.N5 || [], data.N4 || [], data.N3 || [], data.N2 || [])
      .map((word, index) => ({ word, index, level: word.id.split("-")[0] }));
  }

  function buildKanjiIndex() {
    const map = new Map();
    allWords().forEach((entry) => {
      kanjiChars(entry.word.baseKanji).forEach((kanji) => {
        if (!map.has(kanji)) map.set(kanji, []);
        map.get(kanji).push(entry);
      });
    });
    return map;
  }

  // Spellings that are usually written in kana or are too vague to quiz on.
  const WEAK_TEST_WORDS = new Set(
    "居る 有る 為 事 様 内 御 物 所 訳 下さい 頂く 是非 方 後 度 他 分 間 上 下 中 日 時 等 者 化 的 不 無 第 再 各 全 約 最 以 非 未 被 可 反 超 総 諸 元 同 当 大 小 新 高 長 前 何 又 唯 只 更 尚 但し 即ち 及び 因る 致す 成る 為る 無い 或 何れ 凡そ 且つ 尤も 如何 流石 一寸 沢山 矢張り 折角 我 位 程 頃 際 先 点 性 式 用 代 側 辺 通り 中々 楽む 落る 落す 終る 答 祭 釣 可愛そう 所為 為す 極 素 異 粗 振り 御免 見詰める 清む 接ぐ 剥す 湯飲 お前".split(" ")
  );
  const MEANING_FIXES = {
    "n4-101": "junior high school, middle school",
    "n5-220": "mouth",
    "n4-235": "to receive, to eat, to drink"
  };

  // Removes bracketed notes (including nested ones) and "-- notes --".
  function stripNotes(text) {
    let out = text.replace(/--[^]*?--/g, " ");
    while (/\([^()]*\)/.test(out)) out = out.replace(/\([^()]*\)/g, " ");
    return out;
  }

  function normalizeEnglish(text) {
    return text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[-–—]/g, " ")
      .replace(/[^a-z0-9 ]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^((to|a|an|the|be) )+/, "");
  }

  function englishOptions(text) {
    const options = new Set();
    const add = (s) => {
      const n = normalizeEnglish(s);
      if (!n) return;
      options.add(n);
      const trimmed = n.replace(/ (someone|something|someones|oneself|one|somebody|sb|sth)( |$)/g, " ").replace(/ (at|for|of|with|to|on|about|in)$/, "").trim();
      if (trimmed) options.add(trimmed);
    };
    // Keep optional endings too: "health(y)" accepts "health" and "healthy".
    const expanded = text.replace(/(\w)\((\w+)\)/g, "$1$2");
    [stripNotes(text), stripNotes(expanded), text.replace(/[()]/g, " ")].forEach((variant) => {
      add(variant);
      variant.split(/[;,/]/).forEach(add);
    });
    return options;
  }

  // A short prompt: the first two meanings.
  function shortEnglish(text) {
    const parts = stripNotes(text)
      .split(/[;,]/)
      .map((p) => p.replace(/\s+/g, " ").trim())
      .filter(Boolean);
    return parts.length ? parts.slice(0, 2).join(", ") : text;
  }

  function testWordScore(entry, kanji, used) {
    const { word } = entry;
    const text = word.baseKanji;
    let score = entry.index;
    if (word.pos === "Prefix / Suffix") score += 20000;
    if (word.pos === "Conjunction / Particle" || word.pos === "Adnominal") score += 4000;
    if (word.pos === "Expression") score += 1500;
    if (WEAK_TEST_WORDS.has(text)) score += 8000;
    else if (text === kanji) score += 600;
    if (used.has(text)) score += 2500;
    if (/[ァ-ヶ0-9０-９]/.test(text)) score += 4000;
    if (text.length > 4) score += 1500;
    if (word.english.length > 45) score += 300;
    if (!MEANING_FIXES[word.id] && /--|expression for/.test(word.english)) score += 8000;
    if (text[0] === kanji) score -= 150;
    return score;
  }

  // Kanji used in at least `minWords` words, simplest first, each with 2-3 test words.
  // Kanji missing from KANJI_TABLE go last, most used first.
  function getCommonKanji(minWords = 3) {
    const table = new Map();
    (global.KANJI_TABLE || "")
      .trim()
      .split("\n")
      .filter(Boolean)
      .forEach((row, i) => {
        const [kanji, readings, wordId, meaning] = row.trim().split("|");
        table.set(kanji, { rank: i, wordId, readings, meaning });
      });
    const rank = (kanji) => (table.has(kanji) ? table.get(kanji).rank : table.size);
    const used = new Set();
    const meaningOf = (w) => MEANING_FIXES[w.id] || w.english;
    const lead = (w) => normalizeEnglish(shortEnglish(meaningOf(w)).split(",")[0]);

    return [...buildKanjiIndex()]
      .filter(([, entries]) => entries.length >= minWords)
      .sort((a, b) => rank(a[0]) - rank(b[0]) || b[1].length - a[1].length)
      .map(([kanji, entries]) => {
        const chosen = [];
        const first = entries.find((e) => table.has(kanji) && e.word.id === table.get(kanji).wordId);
        if (first) chosen.push(first.word);
        const ranked = entries
          .map((entry) => ({ word: entry.word, score: testWordScore(entry, kanji, used) }))
          .sort((a, b) => a.score - b.score);
        const has = (w) => chosen.some((c) => c.baseKanji === w.baseKanji);
        for (const { word, score } of ranked) {
          if (chosen.length >= 3 || (chosen.length === 2 && score >= 6000)) break;
          if (has(word) || chosen.some((c) => lead(c) === lead(word))) continue;
          chosen.push(word);
        }
        // Fall back to same-meaning words only when needed to reach two.
        for (const { word } of ranked) {
          if (chosen.length >= 2) break;
          if (!has(word)) chosen.push(word);
        }
        chosen.forEach((w) => used.add(w.baseKanji));

        const words = chosen.map((w) => {
          const variants = entries
            .map((e) => e.word)
            .filter((v) => v.baseKanji === w.baseKanji && (v === w || v.pos !== "Prefix / Suffix"));
          const english = shortEnglish(meaningOf(w));
          return {
            id: w.id,
            japanese: w.baseKanji,
            english,
            readings: variants.map((v) => v.baseKana),
            kana: w.baseKana,
            hindi: w.hindi,
            meanings: new Set([english, ...variants.map(meaningOf)].flatMap((m) => [...englishOptions(m)]))
          };
        });
        const info = table.get(kanji) || {};
        return { kanji, readings: info.readings || "", meaning: info.meaning || "", words };
      });
  }

  function isEnglishMatch(word, value) {
    return word.meanings.has(normalizeEnglish(value));
  }

  global.DailyPractice = { getCommonKanji, isEnglishMatch };
})(window);
