// Lightweight Romaji -> Hiragana converter for Kana input fields
(function (global) {
  const ROMAJI_MAP = {
    // 3-char combinations
    kya: "きゃ", kyu: "きゅ", kyo: "きょ",
    sha: "しゃ", shu: "しゅ", sho: "しょ",
    sya: "しゃ", syu: "しゅ", syo: "しょ",
    cha: "ちゃ", chu: "ちゅ", cho: "ちょ",
    tya: "ちゃ", tyu: "ちゅ", tyo: "ちょ",
    nya: "にゃ", nyu: "にゅ", nyo: "にょ",
    hya: "ひゃ", hyu: "ひゅ", hyo: "ひょ",
    mya: "みゃ", myu: "みゅ", myo: "みょ",
    rya: "りゃ", ryu: "りゅ", ryo: "りょ",
    gya: "ぎゃ", gyu: "ぎゅ", gyo: "ぎょ",
    ja: "じゃ", ju: "じゅ", jo: "じょ",
    jya: "じゃ", jyu: "じゅ", jyo: "じょ",
    bya: "びゃ", byu: "びゅ", byo: "びょ",
    pya: "ぴゃ", pyu: "ぴゅ", pyo: "ぴょ",
    shi: "し", chi: "ち", tsu: "つ",
    // 2-char combinations
    ka: "か", ki: "き", ku: "く", ke: "け", ko: "こ",
    sa: "さ", si: "し", su: "す", se: "せ", so: "そ",
    ta: "た", ti: "ち", tu: "つ", te: "て", to: "と",
    na: "な", ni: "に", nu: "ぬ", ne: "ね", no: "の",
    ha: "は", hi: "ひ", hu: "ふ", fu: "ふ", he: "へ", ho: "ほ",
    ma: "ま", mi: "み", mu: "む", me: "め", mo: "も",
    ya: "や", yu: "ゆ", yo: "よ",
    ra: "ら", ri: "り", ru: "る", re: "れ", ro: "ろ",
    wa: "わ", wo: "を",
    ga: "が", gi: "ぎ", gu: "ぐ", ge: "げ", go: "ご",
    za: "ざ", ji: "じ", zi: "じ", zu: "ず", ze: "ぜ", zo: "ぞ",
    da: "だ", di: "ぢ", du: "づ", de: "で", do: "ど",
    ba: "ば", bi: "び", bu: "ぶ", be: "べ", bo: "ぼ",
    pa: "ぱ", pi: "ぴ", pu: "ぷ", pe: "ぺ", po: "ぽ",
    // 1-char vowels
    a: "あ", i: "い", u: "う", e: "え", o: "お",
    // Sounds used in katakana words
    fa: "ふぁ", fi: "ふぃ", fe: "ふぇ", fo: "ふぉ",
    she: "しぇ", che: "ちぇ", je: "じぇ", wi: "うぃ", we: "うぇ",
    thi: "てぃ", dhi: "でぃ", dhu: "でゅ", vu: "ゔ",
    va: "ゔぁ", vi: "ゔぃ", ve: "ゔぇ", vo: "ゔぉ",
    xa: "ぁ", xi: "ぃ", xu: "ぅ", xe: "ぇ", xo: "ぉ",
    "-": "ー"
  };

  function toHiragana(input) {
    let result = "";
    const lower = input.toLowerCase();
    let i = 0;

    while (i < lower.length) {
      const ch = lower[i];

      // Handle small tsu (double consonants like kk, tt, pp, ss)
      if (
        i + 1 < lower.length &&
        ch === lower[i + 1] &&
        /[bcdfghjklmpqrstvwxyz]/.test(ch) &&
        ch !== "n"
      ) {
        result += "っ";
        i += 1;
        continue;
      }

      // Check 3-char, 2-char, 1-char matches
      const three = lower.slice(i, i + 3);
      if (ROMAJI_MAP[three]) {
        result += ROMAJI_MAP[three];
        i += 3;
        continue;
      }

      const two = lower.slice(i, i + 2);
      if (ROMAJI_MAP[two]) {
        result += ROMAJI_MAP[two];
        i += 2;
        continue;
      }

      // n' is always ん (hon'ya -> ほんや)
      if (ch === "n" && lower[i + 1] === "'") {
        result += "ん";
        i += 2;
        continue;
      }

      // 'n' before a consonant or another n -> ん. The last n stays until the next key,
      // so both "konnichi" and "konnnichi" become こんにち.
      if (ch === "n" && i + 1 < lower.length && !/[aiueoy]/.test(lower[i + 1])) {
        if (!result.endsWith("ん")) result += "ん";
        i += 1;
        continue;
      }

      if (ROMAJI_MAP[ch]) {
        result += ROMAJI_MAP[ch];
        i += 1;
        continue;
      }

      result += input[i];
      i += 1;
    }

    return result;
  }

  global.RomajiHelper = { toHiragana };
})(window);
