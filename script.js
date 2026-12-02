const islandTimeEl = document.getElementById("islandTime");
const mainTimeEl = document.getElementById("mainTime");
const startPauseBtn = document.getElementById("startPauseBtn");
const lapResetBtn = document.getElementById("lapResetBtn");
const lapPillsEl = document.getElementById("lapPills");
const lapHistoryEl = document.getElementById("lapHistory");
const lapListEl = document.getElementById("lapList");
const lapCountEl = document.getElementById("lapCount");

let isRunning = false;
let startTimestamp = 0;
let elapsedMs = 0;
let lastLapElapsedMs = 0;
let rafId = null;
const laps = [];

function formatTime(ms) {
  const totalCentiseconds = Math.floor(ms / 10);
  const centiseconds = totalCentiseconds % 100;
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);

  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  const cc = String(centiseconds).padStart(2, "0");
  return `${mm}:${ss},${cc}`;
}

function renderTime(ms) {
  const formatted = formatTime(ms);
  mainTimeEl.textContent = formatted;
  islandTimeEl.textContent = formatted;
}

function tick() {
  if (!isRunning) return;
  elapsedMs = performance.now() - startTimestamp;
  renderTime(elapsedMs);
  rafId = requestAnimationFrame(tick);
}

function updateControls() {
  if (isRunning) {
    startPauseBtn.textContent = "Pause";
    startPauseBtn.classList.add("running");
    lapResetBtn.textContent = "Lap";
    lapResetBtn.disabled = false;
  } else {
    startPauseBtn.textContent = "Start";
    startPauseBtn.classList.remove("running");
    lapResetBtn.textContent = "Reset";
    lapResetBtn.disabled = elapsedMs === 0;
  }
}

function renderLaps() {
  if (laps.length === 0) {
    lapPillsEl.innerHTML = '<span class="lap-empty">No laps recorded</span>';
    lapHistoryEl.hidden = true;
    lapListEl.innerHTML = "";
    return;
  }

  // Show newest laps first in the horizontal pill strip
  lapPillsEl.innerHTML = laps
    .slice(0, 4)
    .map((lap) => `<span class="lap-pill">${formatTime(lap.splitMs)}</span>`)
    .join("");

  lapHistoryEl.hidden = false;
  lapCountEl.textContent = `${laps.length} ${laps.length === 1 ? "lap" : "laps"}`;
  lapListEl.innerHTML = laps
    .map(
      (lap) => `
      <li>
        <span class="lap-num">Lap ${lap.number}</span>
        <span>${formatTime(lap.splitMs)}</span>
      </li>`
    )
    .join("");
}

startPauseBtn.addEventListener("click", () => {
  if (isRunning) {
    isRunning = false;
    cancelAnimationFrame(rafId);
  } else {
    isRunning = true;
    startTimestamp = performance.now() - elapsedMs;
    rafId = requestAnimationFrame(tick);
  }
  updateControls();
});

lapResetBtn.addEventListener("click", () => {
  if (isRunning) {
    const splitMs = elapsedMs - lastLapElapsedMs;
    lastLapElapsedMs = elapsedMs;
    laps.unshift({
      number: laps.length + 1,
      splitMs,
    });
    renderLaps();
  } else {
    elapsedMs = 0;
    lastLapElapsedMs = 0;
    laps.length = 0;
    renderTime(0);
    renderLaps();
    updateControls();
  }
});

renderTime(0);
updateControls();
