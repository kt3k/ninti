const canvas = document.getElementById("wave");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const amps = [1, 0, 0.33, 0, 0.2];
let theta = 0.6;
let playing = false;
let frame = 0;

function readSliders() {
  for (let i = 0; i < 5; i += 1) {
    const input = document.getElementById(`c${i + 1}`);
    amps[i] = Number(input.value) / 100;
    document.getElementById(`o${i + 1}`).textContent = input.value;
  }
}

function draw(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#1c242b";
  ctx.fillRect(0, 0, w, h);
  const cx = w * 0.28;
  const cy = h * 0.48;
  const unit = Math.min(w, h) * 0.16;
  let x = cx;
  let y = cy;
  ctx.lineWidth = 1.5;
  for (let n = 0; n < 5; n += 1) {
    const r = amps[n] * unit;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(r, 0.5), 0, Math.PI * 2);
    ctx.strokeStyle = n % 2 === 0 ? "#e7a23a" : "#8eb8c9";
    ctx.stroke();
    x += r * Math.cos((n + 1) * theta);
    y += r * Math.sin((n + 1) * theta);
  }
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fillStyle = "#f3efe4";
  ctx.fill();
  const left = w * 0.52;
  const mid = h * 0.48;
  ctx.beginPath();
  for (let i = 0; i <= 180; i += 1) {
    const t = (i / 180) * Math.PI * 2;
    let s = 0;
    for (let n = 0; n < 5; n += 1) s += amps[n] * Math.sin((n + 1) * t);
    const px = left + (i / 180) * (w * 0.44);
    const py = mid + s * unit;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = "#f3efe4";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(left, y);
  ctx.strokeStyle = "#e7a23a";
  ctx.stroke();
}

function render() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(2, rect.width);
  const h = Math.max(2, rect.height);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw(ctx, w, h);
  const summary = amps.map((amp, i) => `circle ${i + 1} size ${Math.round(amp * 100)}`).join(", ");
  canvas.setAttribute("aria-label", `Stacked circles drawing a wave. ${summary}.`);
}

function tick() {
  if (!playing) return;
  theta += 0.03;
  render();
  frame = requestAnimationFrame(tick);
}

document.getElementById("play").addEventListener("click", () => {
  if (reduced) return;
  playing = !playing;
  document.getElementById("play").textContent = playing ? "Pause" : "Spin";
  if (playing) tick();
  else cancelAnimationFrame(frame);
});

const presets = {
  square: [100, 0, 33, 0, 20],
  hump: [100, 0, 0, 0, 0],
  fifth: [100, 0, 0, 0, 45],
};
document.querySelectorAll("[data-preset]").forEach((button) => {
  button.addEventListener("click", () => {
    presets[button.dataset.preset].forEach((value, i) => {
      document.getElementById(`c${i + 1}`).value = String(value);
    });
    document.querySelectorAll("[data-preset]").forEach((other) => {
      other.setAttribute("aria-pressed", other === button ? "true" : "false");
    });
    readSliders();
    render();
  });
});
for (let i = 1; i <= 5; i += 1) {
  document.getElementById(`c${i}`).addEventListener("input", () => {
    readSliders();
    render();
  });
}
new ResizeObserver(() => render()).observe(canvas);
readSliders();
render();
