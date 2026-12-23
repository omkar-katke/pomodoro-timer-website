(function () {
  "use strict";

  const HISTORY_KEY = "pomodoro_history_v1";
  const DRAFT_TITLE_KEY = "pomodoro_draft_title_v1";

  function loadHistory() {
    try {
      const raw = window.localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function saveHistory(entries) {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
    } catch (_err) {
      // Ignore storage quota or privacy-mode errors gracefully.
    }
  }

  function addCompletedSession(title, durationMinutes) {
    const trimmed = (title || "").trim();
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: trimmed,
      durationMinutes: Number(durationMinutes) || 25,
      completedAt: new Date().toISOString()
    };
    const entries = loadHistory();
    entries.unshift(entry);
    saveHistory(entries);
    return entries;
  }

  function clearHistory() {
    saveHistory([]);
    return [];
  }

  function loadDraftTitle() {
    try {
      return window.localStorage.getItem(DRAFT_TITLE_KEY) || "";
    } catch (_err) {
      return "";
    }
  }

  function saveDraftTitle(title) {
    try {
      window.localStorage.setItem(DRAFT_TITLE_KEY, title);
    } catch (_err) {
      // Ignore storage errors gracefully.
    }
  }

  window.PomodoroStorage = {
    loadHistory,
    addCompletedSession,
    clearHistory,
    loadDraftTitle,
    saveDraftTitle
  };
})();
