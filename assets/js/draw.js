/** Optional canvas drawing. A page may ignore this file. Colors prefer the CSS tokens on :root. */

function token(name, fallback) {
  if (typeof document === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export function canvasPaper() {
  return token("--paper-canvas", "#f7f3ea");
}

export function clear(ctx, w, h, color) {
  ctx.fillStyle = color || canvasPaper();
  ctx.fillRect(0, 0, w, h);
}

/**
 * Comfortable content box. Labels such as λ = 2 stay inside `margin`.
 * Returns CSS-pixel edges for a canvas of size w × h.
 */
export function layout(w, h, opts = {}) {
  const margin = opts.margin ?? Math.max(28, Math.min(48, Math.round(Math.min(w, h) * 0.09)));
  const left = margin;
  const top = margin;
  const right = Math.max(left + 1, w - margin);
  const bottom = Math.max(top + 1, h - margin);
  return {
    w,
    h,
    margin,
    left,
    top,
    right,
    bottom,
    cx: w / 2,
    cy: h / 2,
    innerW: right - left,
    innerH: bottom - top,
  };
}

/**
 * Stack labeled bands inside a canvas so the last caption stays on screen.
 * Each part is `{ key, weight }`. A lane above each plot holds its caption.
 * Outcome: a short phone frame does not clip a later band.
 */
export function fitBands(height, parts, opts = {}) {
  const padTop = opts.padTop ?? 2;
  const padBottom = opts.padBottom ?? 8;
  const lane = opts.lane ?? 16;
  const list = parts.length ? parts : [{ key: "only", weight: 1 }];
  const budget = Math.max(list.length * 24, height - padTop - padBottom - list.length * lane);
  const weight = list.reduce((sum, part) => sum + (part.weight || 1), 0) || 1;
  const bands = {};
  let top = padTop;
  for (const part of list) {
    const plotH = ((part.weight || 1) / weight) * budget;
    bands[part.key] = {
      label: top,
      top: top + lane,
      height: plotH,
      bottom: top + lane + plotH,
    };
    top += lane + plotH;
  }
  return bands;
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

/** drawArrow is the shared name for the arrowhead helper. */
export function drawArrow(ctx, x0, y0, x1, y1) {
  arrow(ctx, x0, y0, x1, y1);
}

export function haloText(ctx, text, x, y, opts = {}) {
  const {
    color = token("--ink", "#1c1915"),
    size = 13,
    align = "center",
    baseline = "middle",
    weight = 600,
    font = "Source Sans 3",
  } = opts;
  const fontSize = Math.max(11, size);
  ctx.save();
  ctx.font = `${weight} ${fontSize}px "${font}", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  const scale = ctx.getTransform().a || 1;
  const cssW = ctx.canvas.width / scale;
  const cssH = ctx.canvas.height / scale;
  const metrics = ctx.measureText(text);
  const width = metrics.width;
  const height = fontSize;
  let px = x;
  let py = y;
  if (align === "center") px = Math.min(cssW - 6 - width / 2, Math.max(6 + width / 2, x));
  else if (align === "right") px = Math.min(cssW - 6, Math.max(6 + width, x));
  else px = Math.min(cssW - 6 - width, Math.max(6, x));
  if (baseline === "middle") py = Math.min(cssH - 6 - height / 2, Math.max(6 + height / 2, y));
  else if (baseline === "bottom" || baseline === "alphabetic") py = Math.min(cssH - 6, Math.max(6 + height, y));
  else py = Math.min(cssH - 6 - height, Math.max(6, y));
  px = Math.round(px * scale) / scale;
  py = Math.round(py * scale) / scale;
  const left = align === "center" ? px - width / 2 : align === "right" ? px - width : px;
  const top = baseline === "middle" ? py - height / 2 : baseline === "bottom" || baseline === "alphabetic" ? py - height : py;
  ctx.fillStyle = token("--paper-canvas", "rgba(247, 243, 234, 0.94)");
  ctx.beginPath();
  ctx.roundRect(Math.round(left - 3), Math.round(top - 1), Math.ceil(width + 6), Math.ceil(height + 3), 3);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(text, px, py);
  ctx.restore();
}

/** Paper-backed label. Canvas type stays at least 11 CSS pixels. */
export function drawLabel(ctx, text, x, y, opts = {}) {
  haloText(ctx, text, x, y, { ...opts, size: Math.max(11, opts.size || 13) });
}

/**
 * Hairline axis, optionally a calm grid at about 12% ink.
 * `origin` is the axis crossing in CSS pixels. `step` is the grid spacing.
 */
export function drawAxis(ctx, box, opts = {}) {
  const color = opts.color || token("--grid", "rgba(28, 25, 21, 0.12)");
  const x = opts.x ?? box.cx ?? (box.left + box.right) / 2;
  const y = opts.y ?? box.cy ?? (box.top + box.bottom) / 2;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(box.left, y);
  ctx.lineTo(box.right, y);
  if (opts.yAxis !== false) {
    ctx.moveTo(x, box.top);
    ctx.lineTo(x, box.bottom);
  }
  ctx.stroke();
  if (opts.grid && opts.step) {
    const step = opts.step;
    ctx.beginPath();
    for (let gx = x + step; gx < box.right; gx += step) {
      ctx.moveTo(gx, box.top);
      ctx.lineTo(gx, box.bottom);
    }
    for (let gx = x - step; gx > box.left; gx -= step) {
      ctx.moveTo(gx, box.top);
      ctx.lineTo(gx, box.bottom);
    }
    for (let gy = y + step; gy < box.bottom; gy += step) {
      ctx.moveTo(box.left, gy);
      ctx.lineTo(box.right, gy);
    }
    for (let gy = y - step; gy > box.top; gy -= step) {
      ctx.moveTo(box.left, gy);
      ctx.lineTo(box.right, gy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Split bar. Labels sit on the paper above the fill, never inside it.
 * Returns the bottom y of the bar.
 */
export function labeledSplitBar(ctx, x, y, w, barH, segments, caption) {
  ctx.save();
  ctx.font = '600 13px "Source Sans 3", sans-serif';
  let cursor = 0;
  const parts = segments.map((seg) => {
    const sw = Math.max(0, seg.ratio) * w;
    const label = seg.label || "";
    const tw = label ? ctx.measureText(label).width : 0;
    const part = { ...seg, x0: x + cursor, sw, label, tw };
    cursor += sw;
    return part;
  });
  ctx.restore();
  const captionH = caption ? 18 : 0;
  if (caption) {
    drawLabel(ctx, caption, x, y + 9, { align: "left", size: 13, color: token("--soft", "#5c564e"), weight: 600 });
  }
  const labeled = parts.filter((part) => part.label && part.sw > 0);
  const labelH = labeled.length ? 18 : 0;
  const laneY = y + captionH + 9;
  const boxes = labeled
    .map((part) => ({ ...part, left: part.x0 + part.sw / 2 - part.tw / 2 }))
    .sort((a, b) => a.left - b.left);
  let lastRight = x;
  for (const box of boxes) {
    let left = Math.max(box.left, lastRight);
    const maxLeft = x + w - box.tw;
    if (left > maxLeft) left = Math.max(x, maxLeft);
    lastRight = left + box.tw + 8;
    drawLabel(ctx, box.label, left + box.tw / 2, laneY, { size: 13, color: box.color || token("--ink", "#1c1915") });
  }
  const barY = y + captionH + labelH;
  for (const part of parts) {
    if (part.sw <= 0) continue;
    ctx.fillStyle = part.fill;
    ctx.fillRect(part.x0, barY, part.sw, barH);
  }
  return barY + barH;
}

/**
 * Grip for a draggable point. The ring is at least 22px across.
 * `quiet` draws a small cap instead of a ring, for a row of many handles.
 */
export function grabHandle(ctx, x, y, opts = {}) {
  const { color = token("--ink", "#1c1915") } = opts;
  const r = Math.max(11, opts.r || 0);
  const scale = ctx.getTransform().a || 1;
  const px = Math.round(x * scale) / scale;
  const py = Math.round(y * scale) / scale;
  ctx.save();
  if (opts.quiet) {
    ctx.beginPath();
    ctx.arc(px, py, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
    return;
  }
  ctx.beginPath();
  ctx.arc(px, py, r + 3.5, 0, Math.PI * 2);
  ctx.fillStyle = token("--paper-raised", "rgba(251, 248, 242, 0.95)");
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px, py, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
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
