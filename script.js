(function () {
  "use strict";

  const MODES = {
    work: {
      label: "Work",
      durationSeconds: 25 * 60,
      readyStatus: "Ready to focus",
      runningStatus: "Focusing",
      pausedStatus: "Paused"
    },
    break: {
      label: "Break",
      durationSeconds: 5 * 60,
      readyStatus: "Ready for a break",
      runningStatus: "On break",
      pausedStatus: "Break paused"
    }
  };

  const RING_RADIUS = 108;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
  const BASE_TITLE = "Pomodoro Timer";

  const body = document.body;
  const workModeBtn = document.getElementById("workModeBtn");
  const breakModeBtn = document.getElementById("breakModeBtn");
  const sessionTitleGroup = document.getElementById("sessionTitleGroup");
  const sessionTitleInput = document.getElementById("sessionTitleInput");
  const progressRing = document.getElementById("progressRing");
  const timeDisplay = document.getElementById("timeDisplay");
  const statusDisplay = document.getElementById("statusDisplay");
  const startBtn = document.getElementById("startBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const resetBtn = document.getElementById("resetBtn");
  const completedCountEl = document.getElementById("completedCount");
  const navHistoryCountEl = document.getElementById("navHistoryCount");

  progressRing.style.strokeDasharray = `${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`;

  let mode = "work";
  let remainingMs = MODES.work.durationSeconds * 1000;
  let endTimeMs = null;
  let timerId = null;
  let isRunning = false;
  let hasStarted = false;
  let customStatus = null;

  function formatTime(ms) {
    const totalSeconds = Math.ceil(Math.max(0, ms) / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  function updateCountUI(count) {
    completedCountEl.textContent = String(count);
    navHistoryCountEl.textContent = String(count);
  }

  function playChime() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const notes = [523.25, 659.25]; // Gentle C5 -> E5 interval

      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + index * 0.16;

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.6);
      });

      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 1200);
    } catch (_err) {
      // Ignore audio errors if blocked by browser autoplay policy.
    }
  }

  function stopInterval() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function render() {
    const config = MODES[mode];
    const totalMs = config.durationSeconds * 1000;
    const progress = totalMs > 0 ? Math.min(1, Math.max(0, remainingMs / totalMs)) : 0;
    const formatted = formatTime(remainingMs);

    body.dataset.mode = mode;

    workModeBtn.classList.toggle("active", mode === "work");
    workModeBtn.setAttribute("aria-selected", String(mode === "work"));
    breakModeBtn.classList.toggle("active", mode === "break");
    breakModeBtn.setAttribute("aria-selected", String(mode === "break"));

    sessionTitleGroup.classList.toggle("is-break", mode === "break");
    sessionTitleInput.disabled = mode === "break";

    timeDisplay.textContent = formatted;
    progressRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - progress));

    if (customStatus) {
      statusDisplay.textContent = customStatus;
    } else if (isRunning) {
      statusDisplay.textContent = config.runningStatus;
    } else if (hasStarted) {
      statusDisplay.textContent = config.pausedStatus;
    } else {
      statusDisplay.textContent = config.readyStatus;
    }

    startBtn.disabled = isRunning;
    pauseBtn.disabled = !isRunning;

    document.title = isRunning ? `${formatted} • ${config.label} — Pomodoro` : BASE_TITLE;
  }

  function handleCompletion() {
    stopInterval();
    isRunning = false;
    hasStarted = false;
    endTimeMs = null;

    playChime();

    if (mode === "work") {
      const title = sessionTitleInput.value;
      const entries = window.PomodoroStorage.addCompletedSession(title, MODES.work.durationSeconds / 60);
      updateCountUI(entries.length);

      sessionTitleInput.value = "";
      window.PomodoroStorage.saveDraftTitle("");

      mode = "break";
      remainingMs = MODES.break.durationSeconds * 1000;
      customStatus = "Saved! Take a break";
    } else {
      mode = "work";
      remainingMs = MODES.work.durationSeconds * 1000;
      customStatus = "Break done! Ready";
    }

    render();
  }

  function tick() {
    if (!isRunning || endTimeMs === null) return;

    remainingMs = Math.max(0, endTimeMs - Date.now());
    if (remainingMs <= 0) {
      handleCompletion();
      return;
    }

    render();
  }

  function startTimer() {
    if (isRunning) return;

    customStatus = null;
    isRunning = true;
    hasStarted = true;
    endTimeMs = Date.now() + remainingMs;

    render();
    timerId = window.setInterval(tick, 250);
  }

  function pauseTimer() {
    if (!isRunning) return;

    remainingMs = Math.max(0, endTimeMs - Date.now());
    stopInterval();
    isRunning = false;
    endTimeMs = null;
    customStatus = null;

    render();
  }

  function resetTimer() {
    stopInterval();
    isRunning = false;
    hasStarted = false;
    endTimeMs = null;
    customStatus = null;
    remainingMs = MODES[mode].durationSeconds * 1000;

    render();
  }

  function switchMode(nextMode) {
    if (!MODES[nextMode] || nextMode === mode) return;

    stopInterval();
    isRunning = false;
    hasStarted = false;
    endTimeMs = null;
    customStatus = null;
    mode = nextMode;
    remainingMs = MODES[mode].durationSeconds * 1000;

    render();
  }

  // Event listeners
  workModeBtn.addEventListener("click", () => switchMode("work"));
  breakModeBtn.addEventListener("click", () => switchMode("break"));
  startBtn.addEventListener("click", startTimer);
  pauseBtn.addEventListener("click", pauseTimer);
  resetBtn.addEventListener("click", resetTimer);

  sessionTitleInput.addEventListener("input", (event) => {
    window.PomodoroStorage.saveDraftTitle(event.target.value);
  });

  // Sync count if user cleared history in another tab
  window.addEventListener("storage", () => {
    updateCountUI(window.PomodoroStorage.loadHistory().length);
  });

  // Initialize from storage
  sessionTitleInput.value = window.PomodoroStorage.loadDraftTitle();
  updateCountUI(window.PomodoroStorage.loadHistory().length);
  render();
})();
