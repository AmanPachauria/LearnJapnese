(function () {
  const STORAGE_KEY = "nihongo_table_answers_v2";
  const BOOKMARKS_KEY = "nihongo_table_bookmarks_v1";
  const BOOKMARKS_TAB = "bookmarks";
  const DAILY_TAB = "daily";
  const DEFAULT_TIP = document.getElementById("info-banner").innerHTML;

  const wordsById = new Map();
  Object.values(window.JLPT_DATA).forEach((list) => {
    list.forEach((word) => wordsById.set(word.id, word));
  });

  const state = {
    level: "N5",
    mode: "forward", // "forward" | "reverse"
    search: "",
    pos: "all",
    romajiEnabled: true,
    page: 1,
    pageSize: 25,
    answers: loadSavedAnswers(),
    bookmarks: loadBookmarks(), // word ids, newest first
    bookmarkView: "read" // "read" | "practice"
  };

  // DOM references
  const tabButtons = document.querySelectorAll(".tab-btn");
  const modeButtons = document.querySelectorAll(".mode-btn");
  const searchInput = document.getElementById("search-input");
  const posFilter = document.getElementById("pos-filter");
  const romajiToggle = document.getElementById("romaji-toggle");
  const tableHead = document.getElementById("table-head");
  const tableBody = document.getElementById("table-body");
  const scoreDisplay = document.getElementById("score-display");
  const revealAllBtn = document.getElementById("reveal-all-btn");
  const resetAllBtn = document.getElementById("reset-all-btn");
  const paginationInfo = document.getElementById("pagination-info");
  const prevPageBtn = document.getElementById("prev-page-btn");
  const nextPageBtn = document.getElementById("next-page-btn");
  const bookmarkViewBtn = document.getElementById("bookmark-view-btn");
  const romajiLabel = romajiToggle.closest(".toggle-label");
  const infoBanner = document.getElementById("info-banner");
  const tableCard = document.getElementById("table-card");
  const dailyCard = document.getElementById("daily-card");
  const dailyScroll = document.getElementById("daily-scroll");
  const modeSwitch = document.querySelector(".mode-switch");

  const KANJI_TEST_KEY = "nihongo_kanji_test_v1";
  const KANJI_PAGE_KEY = "nihongo_kanji_page_v1";
  const KANJI_PAGE_SIZE = 5;
  let commonKanji = null;
  let commonKanjiCols = 0;
  let kanjiPage = loadKanjiPage();
  let kanjiTestMode = "toEnglish"; // "toEnglish" | "toJapanese"
  const kanjiTestShown = new Set(); // "kanji:一" or "word:一:n5-62" entries whose kana and meaning are visible
  const kanjiTestWords = new Map();
  const kanjiTestAnswers = (() => {
    try {
      return JSON.parse(localStorage.getItem(KANJI_TEST_KEY) || "{}") || {};
    } catch {
      return {};
    }
  })();

  function updateTabCounts() {
    tabButtons.forEach((btn) => {
      const lvl = btn.dataset.level;
      if (lvl === BOOKMARKS_TAB) {
        const count = state.bookmarks.length;
        const sub = btn.querySelector(".tab-sub");
        if (sub) sub.textContent = `${count} saved ${count === 1 ? "word" : "words"}`;
        return;
      }
      if (lvl === DAILY_TAB) {
        const sub = btn.querySelector(".tab-sub");
        if (!commonKanji) commonKanji = window.DailyPractice.getCommonKanji(3);
        if (sub) sub.textContent = `${commonKanji.length} common kanji`;
        return;
      }
      const list = window.JLPT_DATA[lvl] || [];
      const verbCount = list.filter((w) => w.pos === "Verb").length;
      const sub = btn.querySelector(".tab-sub");
      if (sub) {
        sub.textContent = `${list.length} words · ${verbCount} verbs`;
      }
    });
  }

  function loadSavedAnswers() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveAnswers() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.answers));
    } catch {
      // Ignore storage quota errors
    }
  }

  function loadBookmarks() {
    try {
      const saved = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "[]");
      if (!Array.isArray(saved)) return [];
      return [...new Set(saved)].filter((id) => wordsById.has(id));
    } catch {
      return [];
    }
  }

  function saveBookmarks() {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(state.bookmarks));
    } catch {
      // Ignore storage quota errors
    }
  }

  function isBookmarked(wordId) {
    return state.bookmarks.includes(wordId);
  }

  function isReadingBookmarks() {
    return state.level === BOOKMARKS_TAB && state.bookmarkView === "read";
  }

  function toggleBookmark(wordId, btn) {
    if (isBookmarked(wordId)) {
      state.bookmarks = state.bookmarks.filter((id) => id !== wordId);
    } else {
      state.bookmarks.unshift(wordId);
    }
    saveBookmarks();
    updateTabCounts();

    if (state.level === BOOKMARKS_TAB) {
      renderTable();
      return;
    }
    const cell = btn.parentElement;
    const hadFocus = document.activeElement === btn;
    btn.outerHTML = renderBookmarkButton(wordId);
    if (hadFocus) cell.querySelector(".bookmark-btn").focus();
  }

  function renderBookmarkButton(wordId) {
    const saved = isBookmarked(wordId);
    const label = saved ? "Remove bookmark" : "Bookmark this word";
    return `
      <button
        type="button"
        class="bookmark-btn${saved ? " saved" : ""}"
        data-action="bookmark"
        aria-pressed="${saved}"
        aria-label="${label}"
        title="${label}"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" />
        </svg>
      </button>
    `;
  }

  function renderNumberCell(word, rowNum) {
    return `
      <td class="row-number">
        <div>${rowNum}</div>
        ${renderBookmarkButton(word.id)}
      </td>
    `;
  }

  function renderBadges(word) {
    const levelBadge =
      state.level === BOOKMARKS_TAB
        ? `<span class="level-badge">${word.id.split("-")[0].toUpperCase()}</span>`
        : "";
    return `<span class="pos-badge">${word.pos}</span>${levelBadge}`;
  }

  function renderReadingCell(kanji, kana) {
    if (!kanji) return `<td class="no-form" title="This word has no tense form">—</td>`;
    return `
      <td class="reading-cell">
        <div class="reading-kanji">${escapeHtml(kanji)}</div>
        ${kana && kana !== kanji ? `<div class="reading-kana">${escapeHtml(kana)}</div>` : ""}
      </td>
    `;
  }

  function updateViewControls() {
    const onBookmarks = state.level === BOOKMARKS_TAB;
    const reading = isReadingBookmarks();
    document.querySelector(".controls-bar").classList.toggle("reading-mode", reading);
    document.getElementById("practice-table").classList.toggle("reading-table", reading);
    bookmarkViewBtn.hidden = !onBookmarks || state.bookmarks.length === 0;
    bookmarkViewBtn.textContent = reading ? "Practice Bookmarks" : "Read Bookmarks";
    scoreDisplay.hidden = reading;
    revealAllBtn.hidden = reading;
    resetAllBtn.hidden = reading;
    romajiLabel.hidden = reading;
    modeButtons.forEach((b) => b.classList.toggle("active", !reading && b.dataset.mode === state.mode));
  }

  function normalizeText(value) {
    return (value || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  function getFilteredWords() {
    const words =
      state.level === BOOKMARKS_TAB
        ? state.bookmarks.map((id) => wordsById.get(id)).filter(Boolean)
        : window.JLPT_DATA[state.level] || [];
    const q = normalizeText(state.search);
    const qFuzzy = window.HindiHelper ? window.HindiHelper.fuzzyKey(q) : "";

    return words.filter((word) => {
      if (state.pos !== "all" && word.pos !== state.pos) return false;
      if (!q) return true;
      const haystack = [
        word.hindi,
        word.english,
        word.pos,
        word.baseKanji,
        word.baseKana,
        word.presentKanji,
        word.presentKana,
        word.pastKanji,
        word.pastKana,
        word.futureKanji,
        word.futureKana,
        word.teKanji,
        word.teKana,
        word.potentialKanji,
        word.potentialKana
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (haystack.includes(q)) return true;
      // Hinglish search, matched by whole Hindi word: "khana" finds खाना,
      // "kamra" finds कमरा, without matching every -ना verb.
      if (qFuzzy && window.HindiHelper) {
        const H = window.HindiHelper;
        const hindiTokens = H.toRoman(word.hindi || "").split(/[\s/,;()]+/).filter(Boolean);
        const matchesToken = (qt) => {
          const qBase = H.baseFuzzy(qt);
          const qSkel = H.fuzzyKey(qt);
          return hindiTokens.some((tok) => {
            const b = H.baseFuzzy(tok);
            const s = H.fuzzyKey(tok);
            return b === qBase || b.startsWith(qBase) || s === qSkel || (qSkel.length >= 3 && s.startsWith(qSkel));
          });
        };
        return q.split(" ").filter(Boolean).every(matchesToken);
      }
      return false;
    });
  }

  function speakJapanese(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  function getInputKey(wordId, field) {
    return `${state.mode}:${wordId}:${field}`;
  }

  // Keeps the Roman (Hinglish) text behind the converted Hindi display, so a
  // finished word can be respelled correctly (kamra -> कमरा) when it is flushed.
  const hindiInputState = new WeakMap();

  function convertHindiInput(input, flush) {
    const st = hindiInputState.get(input);
    const current = input.value;
    let roman;
    if (st && current.startsWith(st.display)) {
      roman = st.roman + current.slice(st.display.length);
    } else if (st && st.display.startsWith(current)) {
      roman = st.roman.slice(0, Math.max(0, st.roman.length - (st.display.length - current.length)));
    } else {
      roman = current;
    }
    const converted = window.HindiHelper.toDevanagari(roman, flush);
    input.value = converted;
    hindiInputState.set(input, { roman, display: converted });
    return converted;
  }

  let syncingPageSize = false;
  const revealedHints = new Set();

  function revealKey(wordId, field) {
    return `${state.mode}:${wordId}:${field}`;
  }

  function revealFieldsForWord(word) {
    if (state.mode === "forward") {
      return ["baseKanji", "baseKana", "presentKanji", "presentKana", "pastKanji", "teKanji", "potentialKanji"].filter(
        (f) => word[f]
      );
    }
    return ["english", "hindi"].filter((f) => word[f]);
  }

  function isWordRevealed(word) {
    const fields = revealFieldsForWord(word);
    if (!fields.length) return false;
    return fields.every((field) => revealedHints.has(revealKey(word.id, field)));
  }

  function renderRevealButton(word) {
    const shown = isWordRevealed(word);
    const label = shown ? "Hide" : "Show";
    const title = shown ? "Hide answers" : "Show answers";
    return `
      <button
        class="icon-btn"
        data-action="toggle-reveal-row"
        title="${title}"
        aria-pressed="${shown}"
      >${label}</button>
    `;
  }

  function renderClearRowButton() {
    return `
      <button
        type="button"
        class="icon-btn"
        data-action="clear-row"
        title="Clear this word's fields"
        aria-label="Clear this word's fields"
      >Clear</button>
    `;
  }

  function setRevealButton(row, shown) {
    const btn = row.querySelector('[data-action="toggle-reveal-row"]');
    if (!btn) return;
    btn.textContent = shown ? "Hide" : "Show";
    btn.title = shown ? "Hide answers" : "Show answers";
    btn.setAttribute("aria-pressed", String(shown));
  }

  function restoreRevealedHints() {
    tableBody.querySelectorAll(".cell-input").forEach((input) => {
      if (!revealedHints.has(revealKey(input.dataset.wordId, input.dataset.field))) return;
      const hint = tableBody.querySelector(
        `[data-hint-for="${input.dataset.wordId}:${input.dataset.field}"]`
      );
      if (!hint) return;
      hint.textContent = input.dataset.expected;
      hint.classList.add("revealed");
    });
  }

  function isDailyTab() {
    return state.level === DAILY_TAB;
  }

  function saveKanjiTestAnswers() {
    try {
      localStorage.setItem(KANJI_TEST_KEY, JSON.stringify(kanjiTestAnswers));
    } catch {
      // Ignore storage quota errors
    }
  }

  function loadKanjiPage() {
    const saved = Number(localStorage.getItem(KANJI_PAGE_KEY));
    return Number.isInteger(saved) && saved >= 0 ? saved : 0;
  }

  function kanjiPageCount() {
    return Math.max(1, Math.ceil((commonKanji ? commonKanji.length : 0) / KANJI_PAGE_SIZE));
  }

  function currentKanjiPage() {
    if (!commonKanji) return [];
    const page = Math.min(kanjiPage, kanjiPageCount() - 1);
    const start = page * KANJI_PAGE_SIZE;
    return commonKanji.slice(start, start + KANJI_PAGE_SIZE);
  }

  function saveKanjiPage() {
    try {
      localStorage.setItem(KANJI_PAGE_KEY, String(kanjiPage));
    } catch {
      // Ignore storage quota errors
    }
  }

  function isKanjiTestCorrect(word, value, mode = kanjiTestMode) {
    if (mode === "toEnglish") return window.DailyPractice.isEnglishMatch(word, value);
    const typed = normalizeJapanese(value);
    return [word.japanese, ...word.readings].some((form) => normalizeJapanese(form) === typed);
  }

  function kanjiTestClass(word, value) {
    if (!value.trim()) return "";
    return isKanjiTestCorrect(word, value) ? " correct" : " incorrect";
  }

  function splitSenses(text) {
    return String(text || "")
      .split(/\s*[;,/]\s*/)
      .map((part) => part.replace(/\s+/g, " ").trim())
      .filter(Boolean);
  }

  function formatSenses(text) {
    const parts = splitSenses(text);
    if (!parts.length) return escapeHtml(text || "");
    return parts.map((part) => `<span class="kt-sense">${escapeHtml(part)}</span>`).join('<span class="kt-sep">, </span>');
  }

  function kanjiReadingList(readings) {
    return String(readings || "")
      .replace(/[()]/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  }

  function formatKanjiReadings(readings) {
    const parts = kanjiReadingList(readings);
    if (!parts.length) return "";
    return parts.map((part) => `<span class="kt-sense">${escapeHtml(part)}</span>`).join('<span class="kt-sep">・</span>');
  }

  function wordKanaList(word) {
    return [...new Set([word.kana, ...(word.readings || [])].filter(Boolean))];
  }

  function formatWordKana(word) {
    const parts = wordKanaList(word);
    if (!parts.length) return "";
    return parts.map((part) => `<span class="kt-sense">${escapeHtml(part)}</span>`).join('<span class="kt-sep">・</span>');
  }

  function renderKanjiTestCell(item, num) {
    const toEnglish = kanjiTestMode === "toEnglish";
    const rows = item.words
      .map((word) => {
        const key = `${kanjiTestMode}:${item.kanji}:${word.id}`;
        kanjiTestWords.set(key, word);
        const value = kanjiTestAnswers[key] || "";
        const prompt = toEnglish ? escapeHtml(word.japanese) : formatSenses(word.english);
        const answer = toEnglish ? formatSenses(word.english) : escapeHtml(word.japanese);
        const from = toEnglish ? "ja" : "en";
        const to = toEnglish ? "en" : "ja";
        const wordShown = kanjiTestShown.has(`word:${item.kanji}:${word.id}`);
        const promptLabel = toEnglish ? word.japanese : splitSenses(word.english).join(", ");
        return `<div class="kt-word${wordShown ? " revealed" : ""}"><div class="kt-line"><div class="kt-prompt" lang="${from}">${prompt}</div><div class="kt-actions">${toEnglish ? renderKanjiListen(word.japanese, word.kana) : ""}${renderKanjiShow(`word:${item.kanji}:${word.id}`, wordShown, word.japanese)}</div></div><input type="text" class="cell-input kt-input${kanjiTestClass(word, value)}" data-key="${key}" lang="${to}" value="${escapeHtml(value)}" placeholder="${toEnglish ? "English meaning" : "Japanese"}" aria-label="${toEnglish ? "English meaning of" : "Japanese for"} ${escapeHtml(promptLabel)}" autocomplete="off" spellcheck="false" /><div class="kt-answer">${toEnglish ? "" : renderKanjiListen(word.japanese, wordKanaList(word).join("、"))}<span class="kt-kana" lang="ja">${formatWordKana(word)}</span><span class="kt-answer-en" lang="${to}">${answer}</span><span class="kt-hindi" lang="hi">${formatSenses(word.hindi)}</span></div></div>`;
      })
      .join("");
    const shown = kanjiTestShown.has(`kanji:${item.kanji}`);
    const spokenReadings = kanjiReadingList(item.readings).join("、");
    return `<td><div class="kt-card${shown ? " revealed" : ""}"><div class="kt-head"><span class="common-kanji-num">${num}</span><div class="kt-kanji" lang="ja">${escapeHtml(item.kanji)}</div><div class="kt-kanji-info"><div class="kt-kana" lang="ja">${formatKanjiReadings(item.readings)}</div><div class="kt-meaning">${formatSenses(item.meaning)}</div></div><div class="kt-actions">${renderKanjiListen(item.kanji, spokenReadings || item.kanji)}${renderKanjiShow(`kanji:${item.kanji}`, shown, item.kanji)}</div></div><div class="kt-words">${rows}</div></div></td>`;
  }

  function renderKanjiShow(key, shown, label) {
    return `<button type="button" class="kt-show" data-daily-action="kt-show" data-show-key="${escapeHtml(key)}" aria-pressed="${shown}" aria-label="${shown ? "Hide" : "Show"} kana and meaning of ${escapeHtml(label)}">${shown ? "Hide" : "Show"}</button>`;
  }

  function renderKanjiListen(label, speech) {
    return `<button type="button" class="kt-listen" data-daily-action="speak" data-text="${escapeHtml(speech || label)}" title="Listen" aria-label="Listen to ${escapeHtml(label)}"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z"/><path class="kt-wave" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg></button>`;
  }

  // Five kanji per row on wide screens, fewer on narrow ones.
  function renderCommonKanjiRows(force = false) {
    const table = dailyScroll.querySelector(".common-kanji-table");
    if (!table) return;
    const body = table.tBodies[0];
    const width = dailyScroll.clientWidth;
    const cols = width >= 1180 ? 5 : width >= 900 ? 4 : width >= 620 ? 3 : width >= 420 ? 2 : 1;
    if (!force && cols === commonKanjiCols && body.rows.length) return;
    commonKanjiCols = cols;
    table.classList.toggle("to-japanese", kanjiTestMode === "toJapanese");
    const items = currentKanjiPage();
    const start = Math.min(kanjiPage, kanjiPageCount() - 1) * KANJI_PAGE_SIZE;
    let html = "";
    for (let i = 0; i < items.length; i += cols) {
      html += "<tr>";
      for (let c = 0; c < cols; c += 1) {
        const item = items[i + c];
        html += item ? renderKanjiTestCell(item, start + i + c + 1) : '<td class="empty"></td>';
      }
      html += "</tr>";
    }
    body.innerHTML = html;
    syncKanjiPager();
  }

  function allKanjiShown() {
    const items = currentKanjiPage();
    return (
      items.length > 0 &&
      items.every((item) => kanjiTestShown.has(`kanji:${item.kanji}`) && item.words.every((w) => kanjiTestShown.has(`word:${item.kanji}:${w.id}`)))
    );
  }

  function syncKanjiPager() {
    const pager = dailyScroll.querySelector(".kt-pager");
    if (!pager || !commonKanji) return;
    const pages = kanjiPageCount();
    kanjiPage = Math.min(Math.max(0, kanjiPage), pages - 1);
    const start = kanjiPage * KANJI_PAGE_SIZE + 1;
    const end = Math.min(commonKanji.length, start + KANJI_PAGE_SIZE - 1);
    pager.querySelector(".kt-pager-info").textContent = `${start}–${end} of ${commonKanji.length}`;
    pager.querySelector('[data-dir="-1"]').disabled = kanjiPage === 0;
    pager.querySelector('[data-dir="1"]').disabled = kanjiPage >= pages - 1;
  }

  function goKanjiPage(nextPage) {
    const pages = kanjiPageCount();
    const page = Math.min(Math.max(0, nextPage), pages - 1);
    if (page === kanjiPage && dailyScroll.querySelector(".common-kanji-table tbody")?.rows.length) return;
    kanjiPage = page;
    saveKanjiPage();
    renderCommonKanjiRows(true);
    syncKanjiShowAll();
    dailyScroll.scrollTop = 0;
  }

  function syncKanjiShowAll() {
    const btn = dailyScroll.querySelector('[data-daily-action="kt-reveal"]');
    if (!btn) return;
    const all = allKanjiShown();
    btn.setAttribute("aria-pressed", String(all));
    btn.textContent = `${all ? "Hide" : "Show"} all`;
  }

  function renderKanjiTestSection() {
    const modeBtn = (mode, label) =>
      `<button type="button" class="kt-mode${kanjiTestMode === mode ? " active" : ""}" data-daily-action="kt-mode" data-kt-mode="${mode}" aria-pressed="${kanjiTestMode === mode}">${label}</button>`;
    return `
      <section class="daily-section">
        <div class="kt-toolbar">
          <h3><span class="kt-title-jp" lang="ja">漢字</span> ${commonKanji.length} common kanji <span class="common-kanji-note">· simplest first</span></h3>
          <div class="kt-controls">
            <div class="kt-switch" role="group" aria-label="Test direction">
              ${modeBtn("toEnglish", "Kanji → English")}
              ${modeBtn("toJapanese", "English → Kanji")}
            </div>
            <button type="button" class="kt-all" data-daily-action="kt-reveal" aria-pressed="${allKanjiShown()}">${allKanjiShown() ? "Hide" : "Show"} all</button>
          </div>
        </div>
        <table class="common-kanji-table" aria-label="${commonKanji.length} common kanji"><tbody></tbody></table>
        <div class="kt-pager">
          <button type="button" class="kt-page-btn" data-daily-action="kt-page" data-dir="-1">← Previous</button>
          <span class="kt-pager-info"></span>
          <button type="button" class="kt-page-btn kt-page-next" data-daily-action="kt-page" data-dir="1">Next →</button>
        </div>
      </section>
    `;
  }

  function updateKanjiTestInput(input, done = false) {
    const key = input.dataset.key;
    const word = kanjiTestWords.get(key);
    if (!word) return;
    const mode = key.split(":")[0];
    const correct = Boolean(input.value.trim()) && isKanjiTestCorrect(word, input.value, mode);
    // A correct kana answer turns into its kanji spelling once the user moves on.
    if (done && correct && mode === "toJapanese") input.value = word.japanese;
    input.classList.remove("correct", "incorrect");
    if (input.value.trim()) {
      input.classList.add(correct ? "correct" : "incorrect");
      kanjiTestAnswers[key] = input.value;
    } else {
      delete kanjiTestAnswers[key];
    }
    saveKanjiTestAnswers();
  }

  function renderDaily() {
    document.body.classList.add("daily-mode");
    dailyCard.hidden = false;
    tableCard.hidden = true;
    modeSwitch.hidden = true;
    infoBanner.innerHTML = "<strong>Kanji:</strong> Five cards at a time. Type each answer, then press Enter for the next box. Use <strong>Show</strong> to see kana and meaning, and <strong>Next</strong> for the next five. In English → Kanji you can type romaji.";

    if (!commonKanji) commonKanji = window.DailyPractice.getCommonKanji(3);
    kanjiPage = Math.min(kanjiPage, kanjiPageCount() - 1);

    dailyScroll.innerHTML = renderKanjiTestSection();
    renderCommonKanjiRows();
  }

  function renderTable() {
    if (isDailyTab()) {
      renderDaily();
      return;
    }
    document.body.classList.remove("daily-mode");
    dailyCard.hidden = true;
    tableCard.hidden = false;
    modeSwitch.hidden = false;
    infoBanner.innerHTML = DEFAULT_TIP;
    renderTableRows();
    if (!syncingPageSize) syncPageSizeToWindow();
  }

  function tableOverflows(scrollEl) {
    const table = scrollEl.querySelector(".practice-table");
    return table ? table.getBoundingClientRect().height > scrollEl.clientHeight + 1 : false;
  }

  function setPageSize(nextSize, startIdx) {
    state.pageSize = Math.max(1, nextSize);
    state.page = Math.max(1, Math.floor(startIdx / state.pageSize) + 1);
    renderTableRows();
  }

  function syncPageSizeToWindow() {
    const scrollEl = document.querySelector(".table-scroll");
    if (!scrollEl || scrollEl.clientHeight < 40) return;
    if (!tableBody.querySelector("tr[data-word-id]")) return;

    syncingPageSize = true;
    try {
      const wordCount = getFilteredWords().length;
      let startIdx = (state.page - 1) * state.pageSize;

      for (let guard = 0; guard < 40 && state.pageSize > 1 && tableOverflows(scrollEl); guard += 1) {
        setPageSize(state.pageSize - 1, startIdx);
      }

      for (let guard = 0; guard < 40 && state.pageSize < wordCount; guard += 1) {
        const previousSize = state.pageSize;
        setPageSize(previousSize + 1, startIdx);
        if (tableOverflows(scrollEl)) {
          setPageSize(previousSize, startIdx);
          break;
        }
      }

      if (state.pageSize > wordCount && wordCount > 0) setPageSize(wordCount, startIdx);
    } finally {
      syncingPageSize = false;
    }
  }

  function renderTableRows() {
    const words = getFilteredWords();
    const reading = isReadingBookmarks();
    updateViewControls();

    if (reading) {
      tableHead.innerHTML = `
        <tr>
          <th class="col-number">No.</th>
          <th>Hindi &amp; English</th>
          <th>Base</th>
          <th>Present</th>
          <th>Past</th>
          <th>Future</th>
          <th>Te-form</th>
          <th>Potential</th>
          <th>Actions</th>
        </tr>
      `;
    } else if (state.mode === "forward") {
      tableHead.innerHTML = `
        <tr>
          <th class="col-number">No.</th>
          <th>Hindi &amp; English</th>
          <th>Base (Kanji)</th>
          <th>Base (Kana)</th>
          <th>Present (Kanji)</th>
          <th>Present (Kana)</th>
          <th>Past (Kanji)</th>
          <th>Te-form (Kanji)</th>
          <th>Potential (Kanji)</th>
          <th>Actions</th>
        </tr>
      `;
    } else {
      tableHead.innerHTML = `
        <tr>
          <th class="col-number">No.</th>
          <th>Japanese (Present / Past / Future)</th>
          <th>Type English Meaning</th>
          <th>Type Hindi Meaning</th>
          <th>Actions</th>
        </tr>
      `;
    }

    if (words.length === 0) {
      const colSpan = reading ? 9 : state.mode === "forward" ? 10 : 5;
      let message = `No words match your current filter in <strong>JLPT ${state.level}</strong>.`;
      if (state.level === BOOKMARKS_TAB) {
        message = state.bookmarks.length
          ? "No bookmarked words match your current filter."
          : "No bookmarks yet. Click the bookmark icon under a word's number to save it here.";
      }
      tableBody.innerHTML = `
        <tr>
          <td colspan="${colSpan}" class="empty-state">
            ${message}
          </td>
        </tr>
      `;
      paginationInfo.textContent = "Showing 0 words";
      prevPageBtn.disabled = true;
      nextPageBtn.disabled = true;
      updateScore();
      return;
    }

    const totalPages = Math.max(1, Math.ceil(words.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;
    const startIdx = (state.page - 1) * state.pageSize;
    const pageWords = words.slice(startIdx, startIdx + state.pageSize);

    paginationInfo.textContent = `Showing ${startIdx + 1}–${startIdx + pageWords.length} of ${words.length} words (Page ${state.page} of ${totalPages})`;
    prevPageBtn.disabled = state.page <= 1;
    nextPageBtn.disabled = state.page >= totalPages;

    tableBody.innerHTML = pageWords
      .map((word, index) => {
        const rowNum = startIdx + index + 1;
        if (reading) {
          return `
            <tr data-word-id="${word.id}">
              ${renderNumberCell(word, rowNum)}
              <td>
                <div class="word-hindi">${word.hindi}</div>
                <div class="word-english">${escapeHtml(word.english)}</div>
                ${renderBadges(word)}
              </td>
              ${renderReadingCell(word.baseKanji, word.baseKana)}
              ${renderReadingCell(word.presentKanji, word.presentKana)}
              ${renderReadingCell(word.pastKanji, word.pastKana)}
              ${renderReadingCell(word.futureKanji, word.futureKana)}
              ${renderReadingCell(word.teKanji, word.teKana)}
              ${renderReadingCell(word.potentialKanji, word.potentialKana)}
              <td>
                <div class="row-actions">
                  <button class="icon-btn" data-action="speak" data-text="${word.presentKanji}" title="Listen">🔊</button>
                </div>
              </td>
            </tr>
          `;
        }
        if (state.mode === "forward") {
          return `
            <tr data-word-id="${word.id}">
              ${renderNumberCell(word, rowNum)}
              <td>
                <div class="word-hindi">${word.hindi}</div>
                <div class="word-english">${escapeHtml(word.english)}</div>
                ${renderBadges(word)}
              </td>
              ${renderInputCell(word.id, "baseKanji", word.baseKanji, "Kanji...", false)}
              ${renderInputCell(word.id, "baseKana", word.baseKana, "Kana...", true)}
              ${renderInputCell(word.id, "presentKanji", word.presentKanji, "Kanji...", false)}
              ${renderInputCell(word.id, "presentKana", word.presentKana, "Kana...", true)}
              ${renderInputCell(word.id, "pastKanji", word.pastKanji, "Kanji...", false)}
              ${renderInputCell(word.id, "teKanji", word.teKanji, "Kanji...", false)}
              ${renderInputCell(word.id, "potentialKanji", word.potentialKanji, "Kanji...", false)}
              <td>
                <div class="row-actions">
                  <button class="icon-btn" data-action="speak" data-text="${word.presentKanji}" title="Listen">🔊</button>
                  ${renderRevealButton(word)}
                  ${renderClearRowButton()}
                </div>
              </td>
            </tr>
          `;
        }

        // Reverse mode: Japanese -> English & Hindi
        return `
          <tr data-word-id="${word.id}">
            ${renderNumberCell(word, rowNum)}
            <td>
              <div class="word-jp-main">${word.baseKanji}</div>
              ${word.pastKanji
                ? `<div class="word-jp-kana">Present: ${word.presentKanji} · Past: ${word.pastKanji} · Future: ${word.futureKanji}${
                    word.teKanji ? ` · Te: ${word.teKanji}` : ""
                  }${word.potentialKanji ? ` · Potential: ${word.potentialKanji}` : ""}</div>`
                : ""}
              ${renderBadges(word)}
            </td>
            ${renderInputCell(word.id, "english", word.english, "English meaning...", false)}
            ${renderInputCell(word.id, "hindi", word.hindi, "हिंदी अर्थ...", false)}
            <td>
              <div class="row-actions">
                <button class="icon-btn" data-action="speak" data-text="${word.presentKanji}" title="Listen">🔊</button>
                ${renderRevealButton(word)}
                ${renderClearRowButton()}
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    tableBody.querySelectorAll(".cell-input").forEach((input) => {
      if (input.value.trim()) checkInput(input, false);
    });
    restoreRevealedHints();
    updateScore();
  }

  function renderInputCell(wordId, field, expected, placeholder, isKana) {
    if (!expected) return `<td class="no-form" title="This word has no tense form">—</td>`;
    const key = getInputKey(wordId, field);
    const savedVal = state.answers[key] || "";
    return `
      <td>
        <input
          type="text"
          class="cell-input"
          data-word-id="${wordId}"
          data-field="${field}"
          data-expected="${escapeHtml(expected)}"
          data-kana="${isKana ? "true" : "false"}"
          placeholder="${placeholder}"
          value="${escapeHtml(savedVal)}"
          autocomplete="off"
        />
        <span class="answer-hint" data-hint-for="${wordId}:${field}"></span>
      </td>
    `;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // Meanings: ignore bracketed notes and a leading "to "
  function normalizeMeaning(value) {
    return normalizeText(value.normalize("NFC").replace(/\([^)]*\)/g, " ").replace(/[.!?।]/g, "")).replace(/^to /, "");
  }

  // Japanese: ignore spaces and ～, and treat katakana and hiragana as equal
  function normalizeJapanese(value) {
    return value
      .normalize("NFC")
      .replace(/[\s～〜]/g, "")
      .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
      .replace(/ん?n$/i, "ん");
  }

  // Hindi typed as Hinglish, or with a spelling variant (खाना/खना), still counts:
  // both sides are compared by their Roman pronunciation, ignoring vowel length.
  function hindiFuzzyMatch(value, expected) {
    if (!window.HindiHelper || !value || !value.trim()) return false;
    const clean = (s) => s.replace(/\([^)]*\)/g, " ").replace(/[.!?।]/g, "");
    const userKey = window.HindiHelper.fuzzyKey(window.HindiHelper.toRoman(clean(value)));
    if (!userKey) return false;
    const userTokens = userKey.split(" ");
    return clean(expected)
      .split(/[/,;]/)
      .map((opt) => window.HindiHelper.fuzzyKey(window.HindiHelper.toRoman(clean(opt))))
      .some((optKey) => {
        const optTokens = optKey.split(" ");
        return (
          userTokens.length === optTokens.length &&
          userTokens.every(
            (t, i) =>
              t === optTokens[i] ||
              (t.length >= 3 && optTokens[i].length >= 3 && window.HindiHelper.levenshtein(t, optTokens[i]) <= 1)
          )
        );
      });
  }

  function isAnswerCorrect(field, value, expected) {
    if (field === "english" || field === "hindi") {
      const user = normalizeMeaning(value);
      const plain = expected.replace(/\([^)]*\)/g, " ");
      const options = plain.split(field === "english" ? /[;,/]/ : /[/,]/).map(normalizeMeaning);
      return (
        normalizeText(value) === normalizeText(expected) ||
        (user !== "" && options.includes(user)) ||
        (field === "hindi" && hindiFuzzyMatch(value, expected))
      );
    }
    return normalizeJapanese(value) === normalizeJapanese(expected);
  }

  function checkInput(input, flush = true) {
    input.classList.remove("correct", "incorrect");
    if (!input.value.trim()) return false;

    if (flush && input.dataset.field === "hindi" && window.HindiHelper && state.romajiEnabled) {
      convertHindiInput(input, true);
      state.answers[getInputKey(input.dataset.wordId, input.dataset.field)] = input.value;
      saveAnswers();
    }

    const isCorrect = isAnswerCorrect(input.dataset.field, input.value, input.dataset.expected);

    input.classList.add(isCorrect ? "correct" : "incorrect");
    return isCorrect;
  }

  function updateScore() {
    const inputs = tableBody.querySelectorAll(".cell-input");
    let correctCount = 0;
    inputs.forEach((input) => {
      if (input.classList.contains("correct")) correctCount += 1;
    });
    scoreDisplay.textContent = `Score: ${correctCount} / ${inputs.length}`;
  }

  function revealRow(row) {
    const inputs = row.querySelectorAll(".cell-input");
    inputs.forEach((input) => {
      const hint = row.querySelector(
        `[data-hint-for="${input.dataset.wordId}:${input.dataset.field}"]`
      );
      if (hint) {
        revealedHints.add(revealKey(input.dataset.wordId, input.dataset.field));
        hint.textContent = input.dataset.expected;
        hint.classList.add("revealed");
      }
    });
    setRevealButton(row, true);
    if (!syncingPageSize) syncPageSizeToWindow();
  }

  function hideRow(row) {
    row.querySelectorAll(".cell-input").forEach((input) => {
      revealedHints.delete(revealKey(input.dataset.wordId, input.dataset.field));
      const hint = row.querySelector(
        `[data-hint-for="${input.dataset.wordId}:${input.dataset.field}"]`
      );
      if (hint) {
        hint.textContent = "";
        hint.classList.remove("revealed");
      }
    });
    setRevealButton(row, false);
    if (!syncingPageSize) syncPageSizeToWindow();
  }

  function toggleRevealRow(row) {
    const btn = row.querySelector('[data-action="toggle-reveal-row"]');
    const isShown = btn?.getAttribute("aria-pressed") === "true";
    if (isShown) hideRow(row);
    else revealRow(row);
  }

  function clearRow(row) {
    row.querySelectorAll(".cell-input").forEach((input) => {
      input.value = "";
      input.classList.remove("correct", "incorrect");
      hindiInputState.delete(input);
      const key = getInputKey(input.dataset.wordId, input.dataset.field);
      delete state.answers[key];
      revealedHints.delete(revealKey(input.dataset.wordId, input.dataset.field));
      const hint = row.querySelector(
        `[data-hint-for="${input.dataset.wordId}:${input.dataset.field}"]`
      );
      if (hint) {
        hint.textContent = "";
        hint.classList.remove("revealed");
      }
    });
    setRevealButton(row, false);
    saveAnswers();
    updateScore();
    if (!syncingPageSize) syncPageSizeToWindow();
  }

  // Event Listeners
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      state.level = btn.dataset.level;
      if (state.level === BOOKMARKS_TAB) state.bookmarkView = "read";
      state.page = 1;
      renderTable();
    });
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mode = btn.dataset.mode;
      if (state.level === BOOKMARKS_TAB) state.bookmarkView = "practice";
      renderTable();
    });
  });

  bookmarkViewBtn.addEventListener("click", () => {
    state.bookmarkView = state.bookmarkView === "read" ? "practice" : "read";
    renderTable();
  });

  searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    state.page = 1;
    renderTable();
  });

  posFilter.addEventListener("change", (e) => {
    state.pos = e.target.value;
    state.page = 1;
    renderTable();
  });

  prevPageBtn.addEventListener("click", () => {
    if (state.page > 1) {
      state.page -= 1;
      renderTable();
    }
  });

  nextPageBtn.addEventListener("click", () => {
    state.page += 1;
    renderTable();
  });

  romajiToggle.addEventListener("change", (e) => {
    state.romajiEnabled = e.target.checked;
  });

  tableBody.addEventListener("input", (e) => {
    const input = e.target;
    if (!input.classList.contains("cell-input")) return;

    if (state.romajiEnabled && !e.isComposing && input.dataset.kana === "true" && window.RomajiHelper) {
      const converted = window.RomajiHelper.toHiragana(input.value);
      if (converted !== input.value) {
        input.value = converted;
      }
    }

    if (!e.isComposing && input.dataset.field === "hindi" && window.HindiHelper) {
      if (state.romajiEnabled) convertHindiInput(input, false);
      else hindiInputState.delete(input);
    }

    const key = getInputKey(input.dataset.wordId, input.dataset.field);
    state.answers[key] = input.value;
    saveAnswers();
    checkInput(input, false);
    updateScore();
  });

  tableBody.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.isComposing) return;
    const input = e.target;
    if (!input.classList || !input.classList.contains("cell-input")) return;

    e.preventDefault();
    const inputs = Array.from(tableBody.querySelectorAll(".cell-input"));
    const idx = inputs.indexOf(input);
    const nextEmpty =
      inputs.slice(idx + 1).find((el) => !el.value.trim()) ||
      inputs.slice(0, idx).find((el) => !el.value.trim()) ||
      inputs[idx + 1];

    if (nextEmpty) {
      nextEmpty.focus();
      nextEmpty.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  });

  tableBody.addEventListener("focusout", (e) => {
    const input = e.target;
    if (!input.classList || !input.classList.contains("cell-input")) return;
    if (input.dataset.field === "hindi" && window.HindiHelper && state.romajiEnabled) {
      convertHindiInput(input, true);
      state.answers[getInputKey(input.dataset.wordId, input.dataset.field)] = input.value;
      saveAnswers();
    }
    checkInput(input, false);
    updateScore();
  });

  tableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;
    const row = btn.closest("tr");

    if (action === "speak") {
      speakJapanese(btn.dataset.text);
    } else if (action === "toggle-reveal-row" && row) {
      toggleRevealRow(row);
    } else if (action === "bookmark" && row) {
      toggleBookmark(row.dataset.wordId, btn);
    } else if (action === "clear-row" && row) {
      clearRow(row);
    }
  });

  revealAllBtn.addEventListener("click", () => {
    syncingPageSize = true;
    tableBody.querySelectorAll("tr[data-word-id]").forEach((row) => revealRow(row));
    syncingPageSize = false;
    syncPageSizeToWindow();
  });

  resetAllBtn.addEventListener("click", () => {
    tableBody.querySelectorAll(".cell-input").forEach((input) => {
      input.value = "";
      input.classList.remove("correct", "incorrect");
      hindiInputState.delete(input);
      const key = getInputKey(input.dataset.wordId, input.dataset.field);
      delete state.answers[key];
    });
    tableBody.querySelectorAll(".cell-input").forEach((input) => {
      revealedHints.delete(revealKey(input.dataset.wordId, input.dataset.field));
    });
    tableBody.querySelectorAll(".answer-hint").forEach((hint) => {
      hint.textContent = "";
      hint.classList.remove("revealed");
    });
    tableBody.querySelectorAll("tr[data-word-id]").forEach((row) => setRevealButton(row, false));
    saveAnswers();
    updateScore();
    syncPageSizeToWindow();
  });

  dailyScroll.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-daily-action]");
    if (!btn) return;
    const action = btn.dataset.dailyAction;
    const shown = btn.getAttribute("aria-pressed") !== "true";
    if (action === "speak") {
      speakJapanese(btn.dataset.text);
    } else if (action === "kt-mode") {
      kanjiTestMode = btn.dataset.ktMode;
      dailyScroll.querySelectorAll(".kt-mode").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      renderCommonKanjiRows(true);
    } else if (action === "kt-show") {
      const key = btn.dataset.showKey;
      if (shown) kanjiTestShown.add(key);
      else kanjiTestShown.delete(key);
      btn.closest(key.startsWith("kanji:") ? ".kt-card" : ".kt-word").classList.toggle("revealed", shown);
      btn.setAttribute("aria-pressed", String(shown));
      btn.textContent = shown ? "Hide" : "Show";
      const label = btn.getAttribute("aria-label") || "";
      btn.setAttribute("aria-label", label.replace(/^(Show|Hide)/, shown ? "Hide" : "Show"));
      syncKanjiShowAll();
    } else if (action === "kt-reveal") {
      currentKanjiPage().forEach((item) => {
        [`kanji:${item.kanji}`, ...item.words.map((w) => `word:${item.kanji}:${w.id}`)].forEach((key) =>
          shown ? kanjiTestShown.add(key) : kanjiTestShown.delete(key)
        );
      });
      renderCommonKanjiRows(true);
      syncKanjiShowAll();
    } else if (action === "kt-page") {
      goKanjiPage(kanjiPage + Number(btn.dataset.dir));
    }
  });

  dailyScroll.addEventListener("input", (e) => {
    const input = e.target;
    if (!input.classList.contains("kt-input")) return;
    if (kanjiTestMode === "toJapanese" && state.romajiEnabled && !e.isComposing && window.RomajiHelper) {
      const converted = window.RomajiHelper.toHiragana(input.value);
      if (converted !== input.value) input.value = converted;
    }
    updateKanjiTestInput(input);
  });

  dailyScroll.addEventListener("focusout", (e) => {
    if (e.target.classList && e.target.classList.contains("kt-input") && e.target.value.trim()) {
      updateKanjiTestInput(e.target, true);
    }
  });

  dailyScroll.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.isComposing || !e.target.classList.contains("kt-input")) return;
    e.preventDefault();
    updateKanjiTestInput(e.target, true);
    const inputs = Array.from(dailyScroll.querySelectorAll(".kt-input"));
    const idx = inputs.indexOf(e.target);
    const next = inputs.slice(idx + 1).find((el) => !el.value.trim()) || inputs[idx + 1];
    if (next) {
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: "nearest" });
    }
  });

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (isDailyTab()) {
        renderCommonKanjiRows();
        return;
      }
      renderTable();
    }, 80);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => renderTable());
  }

  // Initial render
  updateTabCounts();
  renderTable();
})();
