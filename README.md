# Pomodoro Timer

A clean, minimal Pomodoro timer built with vanilla HTML, CSS, and JavaScript.

## Features

- **25-minute Work / 5-minute Break** timer modes with subtle color shifts (terracotta for Work, sage green for Break)
- **Start, Pause, and Reset** controls with drift-resistant timing (`Date.now()` end timestamp)
- **SVG circular progress ring** and live browser tab countdown
- **Session titles** — name your focus session before or during work (blank titles save as `Untitled session`)
- **Completed session counter** persisted via `localStorage`
- **Session History page** (`history.html`) listing all completed sessions newest-first with titles, timestamps, total focus time, and inline **Clear history** confirmation
- **Pomodoro Technique overview** right below the timer card
- **Gentle completion chime** synthesized with the Web Audio API (no external audio assets)

## Project Structure

```text
pomodoro-timer/
├── index.html    # Main timer page & Pomodoro Technique overview
├── history.html  # Completed session history page
├── styles.css    # Shared minimal, responsive styling
├── storage.js    # localStorage helpers for history & draft title
├── script.js     # Timer logic, mode switching & audio chime
└── history.js    # History list rendering & clear confirmation
```

## Run Locally

Serve the folder over HTTP so `localStorage` is shared consistently between `index.html` and `history.html`:

```bash
python -m http.server 8765 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8765/` in your browser.
