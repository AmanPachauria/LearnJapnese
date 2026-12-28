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

  const GODAN_TE = { う: "って", つ: "って", る: "って", く: "いて", ぐ: "いで", す: "して", ぬ: "んで", ぶ: "んで", む: "んで" };
  const GODAN_POT = { う: "える", つ: "える", る: "える", く: "ける", ぐ: "げる", す: "せる", ぬ: "ねる", ぶ: "べる", む: "める" };
  const NO_POTENTIAL = new Set(["ある", "有る", "できる", "出来る"]);

  /** Build kanji spelling by keeping the kanji prefix and swapping matching okurigana. */
  function okuriganaConj(baseKanji, baseKana, conjKana) {
    if (!baseKanji || !baseKana || baseKanji === baseKana) return conjKana;
    let n = 0;
    while (
      n < baseKanji.length &&
      n < baseKana.length &&
      baseKanji[baseKanji.length - 1 - n] === baseKana[baseKana.length - 1 - n]
    ) {
      n += 1;
    }
    if (n === 0) return conjKana;
    return baseKanji.slice(0, -n) + conjKana.slice(baseKana.length - n);
  }

  function verbTe(stemKana, baseKana, baseKanji) {
    if (!baseKana) return null;
    if (baseKana.endsWith("する")) return baseKana.slice(0, -2) + "して";
    if (baseKana.endsWith("くる")) return baseKana.slice(0, -2) + "きて";
    if (baseKana === "いく" || baseKanji === "行く") return "いって";
    if (stemKana && baseKana === stemKana + "る") return stemKana + "て";
    const last = baseKana.slice(-1);
    const tail = GODAN_TE[last];
    return tail ? baseKana.slice(0, -1) + tail : null;
  }

  function verbPotential(stemKana, baseKana) {
    if (!baseKana || NO_POTENTIAL.has(baseKana)) return null;
    if (baseKana.endsWith("する")) return "できる";
    if (baseKana.endsWith("くる")) return "こられる";
    if (stemKana && baseKana === stemKana + "る") return stemKana + "られる";
    const last = baseKana.slice(-1);
    if (last === "る") return baseKana.slice(0, -1) + "れる";
    const tail = GODAN_POT[last];
    return tail ? baseKana.slice(0, -1) + tail : null;
  }

  function teAndPotential(type, stemKanji, stemKana, baseKanji, baseKana) {
    if (type === "v") {
      const teKana = verbTe(stemKana, baseKana, baseKanji);
      const potKana = verbPotential(stemKana, baseKana);
      return {
        teKanji: teKana ? okuriganaConj(baseKanji, baseKana, teKana) : null,
        teKana,
        potentialKanji: potKana ? okuriganaConj(baseKanji, baseKana, potKana) : null,
        potentialKana: potKana
      };
    }
    if (type === "i") {
      const teStem = stemKanji === "い" ? "よ" : stemKana;
      const teKana = teStem === "よ" ? "よくて" : `${stemKana}くて`;
      const teKanji =
        stemKanji === "い" ? "よくて" : stemKanji ? `${stemKanji}くて` : teKana;
      return { teKanji, teKana, potentialKanji: null, potentialKana: null };
    }
    if (type === "a") {
      const teKana = `${baseKana}で`;
      const teKanji = baseKanji === baseKana ? teKana : `${baseKanji}で`;
      return { teKanji, teKana, potentialKanji: null, potentialKana: null };
    }
    return { teKanji: null, teKana: null, potentialKanji: null, potentialKana: null };
  }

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
      const extra = teAndPotential(type, kanji, kana, baseKanji, baseKana);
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
        futureKana: r[2],
        teKanji: extra.teKanji,
        teKana: extra.teKana,
        potentialKanji: extra.potentialKanji,
        potentialKana: extra.potentialKana
      };
    });
  }

  global.JLPTBuilder = { expand };
  global.JLPT_DATA = { N5: [], N4: [], N3: [], N2: [] };
})(window);
