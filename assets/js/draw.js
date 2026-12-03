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
  const scale = ctx.getTransform().a || 1;
  const cssW = ctx.canvas.width / scale;
  const cssH = ctx.canvas.height / scale;
  const metrics = ctx.measureText(text);
  const width = metrics.width;
  const height = size;
  let px = x;
  let py = y;
  if (align === "center") px = Math.min(cssW - 4 - width / 2, Math.max(4 + width / 2, x));
  else if (align === "right") px = Math.min(cssW - 4, Math.max(4 + width, x));
  else px = Math.min(cssW - 4 - width, Math.max(4, x));
  if (baseline === "middle") py = Math.min(cssH - 4 - height / 2, Math.max(4 + height / 2, y));
  else if (baseline === "bottom" || baseline === "alphabetic") py = Math.min(cssH - 4, Math.max(4 + height, y));
  else py = Math.min(cssH - 4 - height, Math.max(4, y));
  px = Math.round(px * scale) / scale;
  py = Math.round(py * scale) / scale;
  const left = align === "center" ? px - width / 2 : align === "right" ? px - width : px;
  const top = baseline === "middle" ? py - height / 2 : baseline === "bottom" || baseline === "alphabetic" ? py - height : py;
  ctx.fillStyle = "rgba(246, 241, 230, 0.94)";
  ctx.beginPath();
  ctx.roundRect(Math.round(left - 3), Math.round(top - 1), Math.ceil(width + 6), Math.ceil(height + 3), 3);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(text, px, py);
  ctx.restore();
}

/**
 * Split bar with a caption and labels that stay off each other.
 * Wide slices are labeled inside. Narrow slices take a lane above the bar.
 * Returns the bottom y of the bar.
 */
export function labeledSplitBar(ctx, x, y, w, barH, segments, caption) {
  const captionH = caption ? 18 : 0;
  ctx.save();
  ctx.font = '600 13px "Source Sans 3", sans-serif';
  let cursor = 0;
  const parts = segments.map((seg) => {
    const sw = Math.max(0, seg.ratio) * w;
    const label = seg.label || "";
    const tw = label ? ctx.measureText(label).width : 0;
    const part = { ...seg, x0: x + cursor, sw, label, tw, inside: Boolean(label) && sw >= tw + 14 };
    cursor += sw;
    return part;
  });
  ctx.restore();
  const outside = parts.filter((part) => part.label && !part.inside && part.sw > 0);
  const outsideH = outside.length ? 18 : 0;
  if (caption) {
    haloText(ctx, caption, x, y + 9, { align: "left", size: 13, color: "#5c564e", weight: 600 });
  }
  const barY = y + captionH + outsideH;
  for (const part of parts) {
    if (part.sw <= 0) continue;
    ctx.fillStyle = part.fill;
    ctx.fillRect(part.x0, barY, part.sw, barH);
    if (part.label && part.inside) {
      haloText(ctx, part.label, part.x0 + part.sw / 2, barY + barH / 2, {
        size: 13,
        color: part.color || "#1d1a16",
      });
    }
  }
  const laneY = y + captionH + 9;
  const boxes = outside
    .map((part) => ({ ...part, left: part.x0 + part.sw / 2 - part.tw / 2 }))
    .sort((a, b) => a.left - b.left);
  let lastRight = x;
  for (const box of boxes) {
    let left = Math.max(box.left, lastRight);
    const maxLeft = x + w - box.tw;
    if (left > maxLeft) left = Math.max(x, maxLeft);
    lastRight = left + box.tw + 8;
    haloText(ctx, box.label, left + box.tw / 2, laneY, { size: 13, color: box.color || "#1d1a16" });
  }
  return barY + barH;
}

/** Visible grip drawn on a draggable point. The ring is at least 22px across. */
export function grabHandle(ctx, x, y, opts = {}) {
  const { color = "#1d1a16" } = opts;
  const r = Math.max(11, opts.r || 0);
  const scale = ctx.getTransform().a || 1;
  const px = Math.round(x * scale) / scale;
  const py = Math.round(y * scale) / scale;
  ctx.save();
  ctx.beginPath();
  ctx.arc(px, py, r + 3.5, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 250, 244, 0.92)";
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px, py, 1.7, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px - 3.2, py);
  ctx.lineTo(px + 3.2, py);
  ctx.moveTo(px, py - 3.2);
  ctx.lineTo(px, py + 3.2);
  ctx.lineWidth = 1.2;
  ctx.stroke();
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
