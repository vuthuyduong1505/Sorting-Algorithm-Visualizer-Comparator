const COLORS = {
  normal: "linear-gradient(180deg, #60a5fa 0%, #2563eb 100%)",
  compare: "linear-gradient(180deg, #fbbf24 0%, #f59e0b 100%)",
  swap: "linear-gradient(180deg, #f87171 0%, #ef4444 100%)",
  done: "linear-gradient(180deg, #34d399 0%, #10b981 100%)"
};

const state = {
  single: { isPaused: false, runToken: 0 },
  compare: { isPaused: false, runToken: 0 },
  isSorting: false
};

// Đợi thông minh
async function wait(sliderId, token, mode) {
  if (token !== state[mode].runToken) throw new Error("STOP");
  while (state[mode].isPaused) {
      if (token !== state[mode].runToken) throw new Error("STOP");
      await new Promise(r => setTimeout(r, 100));
  }
  const speed = document.getElementById(sliderId).value;
  await new Promise(r => setTimeout(r, 1500 / speed));
}

function createBars(container, size, values = null) {
  if (!container) return;
  container.innerHTML = "";
  const w = container.clientWidth || 800;
  const barW = Math.max(2, Math.floor((w - (size * 6)) / size));
  container.style.setProperty("--bar-width", `${barW}px`);

  const data = values || Array.from({ length: size }, () => Math.floor(Math.random() * 85) + 10);
  data.forEach(v => {
      const b = document.createElement("div");
      b.className = "bar"; b.style.height = `${v}%`; b.style.background = COLORS.normal;
      container.appendChild(b);
  });
  return data;
}

function getStatsDom(prefix) {
  return {
      c: document.getElementById(`${prefix}-comparisons`),
      s: document.getElementById(`${prefix}-swaps`),
      t: document.getElementById(`${prefix}-time`),
      fps: document.getElementById(`${prefix}-fps`),
      tp: document.getElementById(`${prefix}-throughput`)
  };
}

function updateUI(stats, comps, swaps, start, frames) {
  const now = performance.now();
  const elapsed = now - start;
  const sec = Math.max(elapsed / 1000, 0.001);
  if (stats.c) stats.c.innerText = comps;
  if (stats.s) stats.s.innerText = swaps;
  if (stats.t) stats.t.innerText = `${elapsed.toFixed(0)} ms`;
  if (stats.fps) stats.fps.innerText = `${(frames / sec).toFixed(1)} FPS`;
  if (stats.tp) stats.tp.innerText = `${((comps + swaps) / sec).toFixed(0)} ops/s`;
}

// --- THUẬT TOÁN ---

async function bubbleSort(bars, stats, sliderId, token, mode) {
  const v = Array.from(bars).map(b => parseFloat(b.style.height));
  const n = v.length;
  let comps = 0, swaps = 0, frames = 0; const start = performance.now();
  for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
          await wait(sliderId, token, mode);
          frames++; comps++;
          bars[j].style.background = COLORS.compare; bars[j+1].style.background = COLORS.compare;
          if (v[j] > v[j+1]) {
              swaps++; [v[j], v[j+1]] = [v[j+1], v[j]];
              bars[j].style.height = `${v[j]}%`; bars[j+1].style.height = `${v[j+1]}%`;
              bars[j].style.background = COLORS.swap; bars[j+1].style.background = COLORS.swap;
          }
          await wait(sliderId, token, mode);
          bars[j].style.background = COLORS.normal; bars[j+1].style.background = COLORS.normal;
          updateUI(stats, comps, swaps, start, frames);
      }
      bars[n-1-i].style.background = COLORS.done;
  }
  bars[0].style.background = COLORS.done;
}

async function selectionSort(bars, stats, sliderId, token, mode) {
  const v = Array.from(bars).map(b => parseFloat(b.style.height));
  const n = v.length;
  let comps = 0, swaps = 0, frames = 0; const start = performance.now();
  for (let i = 0; i < n - 1; i++) {
      let minIdx = i; bars[i].style.background = COLORS.swap;
      for (let j = i + 1; j < n; j++) {
          await wait(sliderId, token, mode);
          comps++; frames++; bars[j].style.background = COLORS.compare;
          if (v[j] < v[minIdx]) {
              if (minIdx !== i) bars[minIdx].style.background = COLORS.normal;
              minIdx = j; bars[minIdx].style.background = COLORS.swap;
          } else { await wait(sliderId, token, mode); bars[j].style.background = COLORS.normal; }
          updateUI(stats, comps, swaps, start, frames);
      }
      if (minIdx !== i) { swaps++; [v[i], v[minIdx]] = [v[minIdx], v[i]]; bars[i].style.height = `${v[i]}%`; bars[minIdx].style.height = `${v[minIdx]}%`; }
      bars[i].style.background = COLORS.done;
      if (minIdx !== i) bars[minIdx].style.background = COLORS.normal;
  }
  bars[n-1].style.background = COLORS.done;
}

async function insertionSort(bars, stats, sliderId, token, mode) {
  const v = Array.from(bars).map(b => parseFloat(b.style.height));
  const n = v.length;
  let comps = 0, swaps = 0, frames = 0; const start = performance.now();
  bars[0].style.background = COLORS.done;
  for (let i = 1; i < n; i++) {
      let key = v[i]; let j = i - 1; bars[i].style.background = COLORS.swap;
      while (j >= 0 && v[j] > key) {
          await wait(sliderId, token, mode);
          comps++; frames++; swaps++;
          bars[j].style.background = COLORS.compare;
          v[j+1] = v[j]; bars[j+1].style.height = `${v[j+1]}%`;
          await wait(sliderId, token, mode);
          bars[j].style.background = COLORS.done;
          j--; updateUI(stats, comps, swaps, start, frames);
      }
      v[j+1] = key; bars[j+1].style.height = `${key}%`;
      for(let k=0; k<=i; k++) bars[k].style.background = COLORS.done;
  }
}

async function quickSort(bars, stats, sliderId, token, mode) {
  const v = Array.from(bars).map(b => parseFloat(b.style.height));
  let comps = 0, swaps = 0, frames = 0; const start = performance.now();
  async function partition(low, high) {
      let pivot = v[high]; bars[high].style.background = COLORS.swap;
      let i = low - 1;
      for (let j = low; j < high; j++) {
          await wait(sliderId, token, mode);
          comps++; frames++; bars[j].style.background = COLORS.compare;
          if (v[j] < pivot) { i++; swaps++; [v[i], v[j]] = [v[j], v[i]]; bars[i].style.height = `${v[i]}%`; bars[j].style.height = `${v[j]}%`; }
          await wait(sliderId, token, mode);
          bars[j].style.background = COLORS.normal;
          updateUI(stats, comps, swaps, start, frames);
      }
      swaps++; [v[i+1], v[high]] = [v[high], v[i+1]];
      bars[i+1].style.height = `${v[i+1]}%`; bars[high].style.height = `${v[high]}%`; bars[high].style.background = COLORS.normal;
      return i+1;
  }
  async function sort(low, high) {
      if (low < high) { let pi = await partition(low, high); await sort(low, pi - 1); await sort(pi + 1, high); }
  }
  await sort(0, v.length - 1);
  bars.forEach(b => b.style.background = COLORS.done);
}

async function mergeSort(bars, stats, sliderId, token, mode) {
  const v = Array.from(bars).map(b => parseFloat(b.style.height));
  let comps = 0, swaps = 0, frames = 0; const start = performance.now();
  async function merge(l, m, r) {
      let n1 = m - l + 1, n2 = r - m;
      let L = v.slice(l, m + 1), R = v.slice(m + 1, r + 1);
      let i = 0, j = 0, k = l;
      while (i < n1 && j < n2) {
          await wait(sliderId, token, mode);
          comps++; frames++; swaps++;
          bars[k].style.background = COLORS.compare;
          if (L[i] <= R[j]) v[k] = L[i++]; else v[k] = R[j++];
          bars[k].style.height = `${v[k]}%`;
          await wait(sliderId, token, mode);
          bars[k].style.background = COLORS.done;
          k++; updateUI(stats, comps, swaps, start, frames);
      }
      while (i < n1) { v[k] = L[i++]; bars[k].style.height = `${v[k]}%`; bars[k].style.background = COLORS.done; k++; }
      while (j < n2) { v[k] = R[j++]; bars[k].style.height = `${v[k]}%`; bars[k].style.background = COLORS.done; k++; }
  }
  async function sort(l, r) {
      if (l < r) { let m = Math.floor((l + r) / 2); await sort(l, m); await sort(m + 1, r); await merge(l, m, r); }
  }
  await sort(0, v.length - 1);
}

async function runAlgo(algo, bars, stats, sliderId, token, mode) {
  if (algo === "bubble") await bubbleSort(bars, stats, sliderId, token, mode);
  else if (algo === "selection") await selectionSort(bars, stats, sliderId, token, mode);
  else if (algo === "insertion") await insertionSort(bars, stats, sliderId, token, mode);
  else if (algo === "quick") await quickSort(bars, stats, sliderId, token, mode);
  else if (algo === "merge") await mergeSort(bars, stats, sliderId, token, mode);
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. SINGLE
  document.getElementById("btn-action").onclick = () => {
      state.single.runToken++; state.single.isPaused = false;
      createBars(document.getElementById("array-container"), parseInt(document.getElementById("size-slider").value));
      document.getElementById("btn-pause").innerText = "Tạm dừng";
  };
  document.getElementById("btn-sort").onclick = async () => {
      if (state.isSorting) return;
      state.isSorting = true; state.single.runToken++; state.single.isPaused = false;
      const algo = document.getElementById("sort").value;
      const bars = document.getElementById("array-container").querySelectorAll(".bar");
      try { await runAlgo(algo, bars, getStatsDom("single"), "speed-slider", state.single.runToken, "single"); } catch(e){}
      state.isSorting = false;
  };
  document.getElementById("btn-pause").onclick = function() {
      state.single.isPaused = !state.single.isPaused; this.innerText = state.single.isPaused ? "Tiếp tục" : "Tạm dừng";
  };
  document.getElementById("btn-reset").onclick = () => document.getElementById("btn-action").click();

  // 2. COMPARE
  document.getElementById("cp-btn-action").onclick = () => {
      state.compare.runToken++; state.compare.isPaused = false;
      const size = parseInt(document.getElementById("cp-size-slider").value);
      const data = Array.from({ length: size }, () => Math.floor(Math.random() * 80) + 10);
      createBars(document.getElementById("compare-container-1"), size, data);
      createBars(document.getElementById("compare-container-2"), size, data);
      document.getElementById("cp-btn-pause").innerText = "Tạm dừng";
  };
  document.getElementById("cp-btn-sort").onclick = async () => {
      state.compare.runToken++; state.compare.isPaused = false;
      const token = state.compare.runToken;
      Promise.all([
          runAlgo(document.getElementById("sort-1").value, document.getElementById("compare-container-1").querySelectorAll(".bar"), getStatsDom("compare-1"), "cp-speed-slider", token, "compare"),
          runAlgo(document.getElementById("sort-2").value, document.getElementById("compare-container-2").querySelectorAll(".bar"), getStatsDom("compare-2"), "cp-speed-slider", token, "compare")
      ]);
  };
  document.getElementById("cp-btn-pause").onclick = function() {
      state.compare.isPaused = !state.compare.isPaused; this.innerText = state.compare.isPaused ? "Tiếp tục" : "Tạm dừng";
  };
  document.getElementById("cp-btn-reset").onclick = () => document.getElementById("cp-btn-action").click();

  // 3. TABS
  document.getElementById("single-view").onclick = function() {
      document.getElementById("single-tab").classList.remove("hidden");
      document.getElementById("compare-tab").classList.add("hidden");
      this.classList.add("active"); document.getElementById("compare-view").classList.remove("active");
      state.single.runToken++;
  };
  document.getElementById("compare-view").onclick = function() {
      document.getElementById("compare-tab").classList.remove("hidden");
      document.getElementById("single-tab").classList.add("hidden");
      this.classList.add("active"); document.getElementById("single-view").classList.remove("active");
      state.compare.runToken++;
  };

  setTimeout(() => document.getElementById("btn-action").click(), 500);
});