(function () {
  const STORAGE_KEY = "nihongo_table_answers_v2";
  const BOOKMARKS_KEY = "nihongo_table_bookmarks_v1";
  const BOOKMARKS_TAB = "bookmarks";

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

  function updateTabCounts() {
    tabButtons.forEach((btn) => {
      const lvl = btn.dataset.level;
      if (lvl === BOOKMARKS_TAB) {
        const count = state.bookmarks.length;
        const sub = btn.querySelector(".tab-sub");
        if (sub) sub.textContent = `${count} saved ${count === 1 ? "word" : "words"}`;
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

  function renderTable() {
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

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => renderTable(), 80);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => renderTable());
  }

  // Initial render
  updateTabCounts();
  renderTable();
})();
