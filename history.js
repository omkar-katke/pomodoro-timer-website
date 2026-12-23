(function () {
  "use strict";

  const navHistoryCountEl = document.getElementById("navHistoryCount");
  const historySummaryEl = document.getElementById("historySummary");
  const historyActionsEl = document.getElementById("historyActions");
  const clearHistoryBtn = document.getElementById("clearHistoryBtn");
  const confirmClearGroup = document.getElementById("confirmClearGroup");
  const confirmClearBtn = document.getElementById("confirmClearBtn");
  const cancelClearBtn = document.getElementById("cancelClearBtn");
  const historyListEl = document.getElementById("historyList");
  const emptyStateEl = document.getElementById("emptyState");

  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });

  function formatTimestamp(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "Completed";
    return dateFormatter.format(date);
  }

  function setConfirmState(showConfirm) {
    clearHistoryBtn.hidden = showConfirm;
    confirmClearGroup.hidden = !showConfirm;
  }

  function render() {
    const entries = window.PomodoroStorage.loadHistory();
    const totalCount = entries.length;
    const totalMinutes = entries.reduce((sum, entry) => sum + (Number(entry.durationMinutes) || 25), 0);

    navHistoryCountEl.textContent = String(totalCount);
    const sessionWord = totalCount === 1 ? "session" : "sessions";
    historySummaryEl.textContent = `${totalCount} ${sessionWord} · ${totalMinutes} min focused`;

    historyListEl.textContent = "";

    if (totalCount === 0) {
      historyActionsEl.hidden = true;
      setConfirmState(false);
      emptyStateEl.hidden = false;
      return;
    }

    historyActionsEl.hidden = false;
    emptyStateEl.hidden = true;

    const fragment = document.createDocumentFragment();

    entries.forEach((entry) => {
      const li = document.createElement("li");
      li.className = "history-item";

      const main = document.createElement("div");
      main.className = "history-item-main";

      const title = document.createElement("p");
      const trimmedTitle = (entry.title || "").trim();
      title.className = trimmedTitle ? "history-item-title" : "history-item-title is-untitled";
      title.textContent = trimmedTitle || "Untitled session";

      const time = document.createElement("p");
      time.className = "history-item-time";
      time.textContent = formatTimestamp(entry.completedAt);

      main.appendChild(title);
      main.appendChild(time);

      const duration = document.createElement("span");
      duration.className = "history-item-duration";
      duration.textContent = `${Number(entry.durationMinutes) || 25} min`;

      li.appendChild(main);
      li.appendChild(duration);
      fragment.appendChild(li);
    });

    historyListEl.appendChild(fragment);
  }

  clearHistoryBtn.addEventListener("click", () => setConfirmState(true));
  cancelClearBtn.addEventListener("click", () => setConfirmState(false));
  confirmClearBtn.addEventListener("click", () => {
    window.PomodoroStorage.clearHistory();
    setConfirmState(false);
    render();
  });

  window.addEventListener("storage", render);

  render();
})();
