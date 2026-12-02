/** Small canvas helpers shared by the explainers. */

export function clear(ctx, w, h, color = "#f3efe4") {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
}

export function arrow(ctx, x0, y0, x1, y1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const ang = Math.atan2(dy, dx);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  const head = Math.max(8, Math.min(13, len * 0.18));
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - head * Math.cos(ang - 0.38), y1 - head * Math.sin(ang - 0.38));
  ctx.lineTo(x1 - head * Math.cos(ang + 0.38), y1 - head * Math.sin(ang + 0.38));
  ctx.closePath();
  ctx.fill();
}

export function haloText(ctx, text, x, y, opts = {}) {
  const {
    color = "#1d1a16",
    size = 13,
    align = "center",
    baseline = "middle",
    weight = 600,
    font = "Source Sans 3",
  } = opts;
  ctx.save();
  ctx.font = `${weight} ${size}px "${font}", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.lineJoin = "round";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "rgba(243, 239, 228, 0.94)";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Line through (ox, oy) in direction (dx, dy), clipped to the canvas. */
export function clipLine(ox, oy, dx, dy, w, h) {
  const pts = [];
  const consider = (t) => {
    const x = ox + t * dx;
    const y = oy + t * dy;
    if (x >= -2 && x <= w + 2 && y >= -2 && y <= h + 2) pts.push([x, y]);
  };
  if (Math.abs(dx) > 1e-8) {
    consider((0 - ox) / dx);
    consider((w - ox) / dx);
  }
  if (Math.abs(dy) > 1e-8) {
    consider((0 - oy) / dy);
    consider((h - oy) / dy);
  }
  if (pts.length < 2) return null;
  let best = [pts[0], pts[1]];
  let bestD = -1;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
      if (d > bestD) {
        bestD = d;
        best = [pts[i], pts[j]];
      }
    }
  }
  return best;
}
