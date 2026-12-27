// Expands compact rows [type, hindi, english, kanji, kana, number] into full practice entries.
// Verbs and い-adjectives are stored as stems. Words without tenses get null past/future.
(function (global) {
  const POS = {
    v: "Verb",
    n: "Noun",
    p: "Pronoun",
    i: "い-Adjective",
    a: "な-Adjective",
    r: "Adverb",
    m: "Number",
    d: "Adnominal",
    c: "Conjunction / Particle",
    e: "Expression",
    x: "Prefix / Suffix"
  };

  function forms(type, s, tomorrow) {
    if (type === "v") return [`${s}ます`, `${s}ました`, `${tomorrow}${s}ます`];
    if (type === "i") {
      // いい is irregular: past is よかった
      const past = s === "い" ? "よ" : s;
      return [`${s}いです`, `${past}かったです`, `${tomorrow}${s}いです`];
    }
    if (type === "a") return [`${s}です`, `${s}でした`, `${tomorrow}${s}です`];
    if (type === "n" || type === "p" || type === "m") return [`${s}です`, `${s}でした`, `${s}になります`];
    return [s, null, null];
  }

  function expand(level, rows) {
    return rows.map(([type, hindi, english, kanji, kana, number, baseK, baseR]) => {
      const k = forms(type, kanji, "明日");
      const r = forms(type, kana, "あした");
      const baseKanji = baseK || (type === "i" ? `${kanji}い` : kanji);
      const baseKana = baseR || (type === "i" ? `${kana}い` : kana);
      return {
        id: `${level}-${number}`,
        hindi,
        english,
        pos: POS[type],
        baseKanji,
        baseKana,
        presentKanji: k[0],
        presentKana: r[0],
        pastKanji: k[1],
        pastKana: r[1],
        futureKanji: k[2],
        futureKana: r[2]
      };
    });
  }

  global.JLPTBuilder = { expand };
  global.JLPT_DATA = { N5: [], N4: [], N3: [], N2: [] };
})(window);
