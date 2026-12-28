(function () {
  const STORAGE_KEY = "nihongo_table_answers_v2";

  const state = {
    level: "N5",
    mode: "forward", // "forward" | "reverse"
    search: "",
    pos: "all",
    romajiEnabled: true,
    page: 1,
    pageSize: 25,
    answers: loadSavedAnswers()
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

  function updateTabCounts() {
    tabButtons.forEach((btn) => {
      const lvl = btn.dataset.level;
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

  function normalizeText(value) {
    return (value || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  function getFilteredWords() {
    const words = window.JLPT_DATA[state.level] || [];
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
        word.futureKana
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

    if (state.mode === "forward") {
      tableHead.innerHTML = `
        <tr>
          <th class="col-number">No.</th>
          <th>Hindi &amp; English</th>
          <th>Base (Kanji)</th>
          <th>Base (Kana)</th>
          <th>Present (Kanji)</th>
          <th>Present (Kana)</th>
          <th>Past (Kanji)</th>
          <th>Past (Kana)</th>
          <th>Future (Kanji)</th>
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
      const colSpan = state.mode === "forward" ? 10 : 5;
      tableBody.innerHTML = `
        <tr>
          <td colspan="${colSpan}" class="empty-state">
            No words match your current filter in <strong>JLPT ${state.level}</strong>.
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
        if (state.mode === "forward") {
          return `
            <tr data-word-id="${word.id}">
              <td class="row-number">${rowNum}</td>
              <td>
                <div class="word-hindi">${word.hindi}</div>
                <div class="word-english">${escapeHtml(word.english)}</div>
                <span class="pos-badge">${word.pos}</span>
              </td>
              ${renderInputCell(word.id, "baseKanji", word.baseKanji, "Kanji...", false)}
              ${renderInputCell(word.id, "baseKana", word.baseKana, "Kana...", true)}
              ${renderInputCell(word.id, "presentKanji", word.presentKanji, "Kanji...", false)}
              ${renderInputCell(word.id, "presentKana", word.presentKana, "Kana...", true)}
              ${renderInputCell(word.id, "pastKanji", word.pastKanji, "Kanji...", false)}
              ${renderInputCell(word.id, "pastKana", word.pastKana, "Kana...", true)}
              ${renderInputCell(word.id, "futureKanji", word.futureKanji, "Kanji...", false)}
              <td>
                <div class="row-actions">
                  <button class="icon-btn" data-action="speak" data-text="${word.presentKanji}" title="Listen">🔊</button>
                  <button class="icon-btn" data-action="reveal-row" title="Show answers">Show</button>
                </div>
              </td>
            </tr>
          `;
        }

        // Reverse mode: Japanese -> English & Hindi
        return `
          <tr data-word-id="${word.id}">
            <td class="row-number">${rowNum}</td>
            <td>
              <div class="word-jp-main">${word.baseKanji}</div>
              ${word.pastKanji ? `<div class="word-jp-kana">Present: ${word.presentKanji} · Past: ${word.pastKanji} · Future: ${word.futureKanji}</div>` : ""}
              <span class="pos-badge">${word.pos}</span>
            </td>
            ${renderInputCell(word.id, "english", word.english, "English meaning...", false)}
            ${renderInputCell(word.id, "hindi", word.hindi, "हिंदी अर्थ...", false)}
            <td>
              <div class="row-actions">
                <button class="icon-btn" data-action="speak" data-text="${word.presentKanji}" title="Listen">🔊</button>
                <button class="icon-btn" data-action="reveal-row" title="Show answers">Show</button>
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
      state.page = 1;
      renderTable();
    });
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.mode = btn.dataset.mode;
      renderTable();
    });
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
    } else if (action === "reveal-row" && row) {
      revealRow(row);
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
