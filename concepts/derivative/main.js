const canvas = document.getElementById("trail");
const zoom = document.getElementById("zoom");
const near = document.getElementById("near");

function f(x) {
  return Math.sin(x);
}

function draw(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  const t = Number(zoom.value) / 100;
  const span = 3.2 * (1 - t) + 0.35 * t;
  const mid = Math.PI / 2;
  const x0 = mid - span;
  const x1 = mid + span;
  const pad = 20;
  const X = (x) => pad + ((x - x0) / (x1 - x0)) * (w - pad * 2);
  const Y = (y) => h * 0.72 - y * (h * 0.42);
  ctx.strokeStyle = "#1c2a1f";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 120; i += 1) {
    const x = x0 + ((x1 - x0) * i) / 120;
    const px = X(x);
    const py = Y(f(x));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  const slope = (f(mid + 0.08) - f(mid - 0.08)) / 0.16;
  ctx.strokeStyle = "#c4552a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(X(mid - 0.45), Y(f(mid) - slope * 0.45));
  ctx.lineTo(X(mid + 0.45), Y(f(mid) + slope * 0.45));
  ctx.stroke();
  near.textContent = t > 0.72 ? "close" : t > 0.35 ? "middling" : "wide";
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
  const closeness = Number(zoom.value) > 72 ? "close" : Number(zoom.value) > 35 ? "middling" : "wide";
  canvas.setAttribute("aria-label", `A smooth hill. The window is ${closeness}, and the red line is the steepness in that window.`);
}
zoom.addEventListener("input", render);
new ResizeObserver(() => render()).observe(canvas);
render();
