/**
 * A small engraver's toolkit for the canvas drawings: tinted grounds, parallel hatching clipped to
 * a shape, fine outlines, engraved sky lines, rings around the sun and light blooms.
 */
import { rng } from '../../model/math';

export interface Pen {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** one hundredth of the shorter side */
  u: number;
  /** the finest line the plate holds */
  lw: number;
  r: () => number;
  /** ink as an "r,g,b" triple */
  ink: string;
}

export function makePen(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number, ink = '255,226,214'): Pen {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  return { ctx, w, h, u: Math.min(w, h) / 100, lw: Math.max(0.7, Math.min(w, h) / 900), r: rng(seed), ink };
}

export const inkA = (p: Pen, a: number) => `rgba(${p.ink},${a})`;

/** bounding boxes of shapes, so hatching only covers the shape and not the whole plate */
const boxes = new WeakMap<Path2D, number[]>();
export function withBox(path: Path2D, x0: number, y0: number, x1: number, y1: number) {
  boxes.set(path, [x0, y0, x1, y1]);
  return path;
}

/** vertical ground gradient; stops are [0..1, colour] */
export function ground(p: Pen, stops: [number, string][]) {
  const g = p.ctx.createLinearGradient(0, 0, 0, p.h);
  for (const [o, c] of stops) g.addColorStop(o, c);
  p.ctx.fillStyle = g;
  p.ctx.fillRect(0, 0, p.w, p.h);
}

export function fill(p: Pen, path: Path2D, color: string) {
  p.ctx.fillStyle = color;
  p.ctx.fill(path);
}

export function stroke(p: Pen, path: Path2D, alpha: number, width = 1) {
  p.ctx.strokeStyle = inkA(p, alpha);
  p.ctx.lineWidth = p.lw * width;
  p.ctx.stroke(path);
}

/** parallel lines at `angle` (degrees, 0 = horizontal) every `gap` pixels, clipped to the shape */
export function hatch(p: Pen, path: Path2D | null, angle: number, gap: number, alpha: number, width = 1, wobble = 0) {
  const { ctx } = p;
  ctx.save();
  if (path) ctx.clip(path);
  const a = (angle * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const [x0, y0, x1, y1] = (path && boxes.get(path)) || [0, 0, p.w, p.h];
  const R = Math.hypot(x1 - x0, y1 - y0) / 2 + 2;
  ctx.strokeStyle = inkA(p, alpha);
  ctx.lineWidth = p.lw * width;
  ctx.beginPath();
  for (let s = -R; s <= R; s += Math.max(1, gap)) {
    const ox = (x0 + x1) / 2 - dy * s;
    const oy = (y0 + y1) / 2 + dx * s;
    const j = wobble ? (p.r() - 0.5) * wobble : 0;
    ctx.moveTo(ox - dx * R, oy - dy * R + j);
    ctx.lineTo(ox + dx * R, oy + dy * R - j);
  }
  ctx.stroke();
  ctx.restore();
}

/** engraved horizontal sky lines, closer together towards the horizon, broken by a little noise */
export function skyLines(p: Pen, y0: number, y1: number, gapFar: number, gapNear: number, alpha: number) {
  const { ctx } = p;
  ctx.strokeStyle = inkA(p, alpha);
  ctx.lineWidth = p.lw * 0.8;
  ctx.beginPath();
  for (let t = 0; t < 1; ) {
    const y = y0 + (y1 - y0) * t;
    let x = -10;
    while (x < p.w + 10) {
      const run = p.u * (6 + p.r() * 30);
      ctx.moveTo(x, y + Math.sin(x * 0.01 + t * 9) * p.u * 0.3);
      ctx.lineTo(x + run, y + Math.sin((x + run) * 0.01 + t * 9) * p.u * 0.3);
      x += run + p.u * (p.r() * 3);
    }
    t += (gapFar + (gapNear - gapFar) * t) / Math.max(1, y1 - y0);
  }
  ctx.stroke();
}

/** concentric rings around the sun, like the engraved rays of a woodblock print */
export function rings(p: Pen, x: number, y: number, r0: number, r1: number, gap: number, alpha: number) {
  const { ctx } = p;
  ctx.strokeStyle = inkA(p, alpha);
  ctx.lineWidth = p.lw * 0.8;
  ctx.beginPath();
  for (let r = r0; r < r1; r += gap * (1 + (r - r0) / (r1 - r0))) {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }
  ctx.stroke();
}

/** a soft bloom of light */
export function glow(p: Pen, x: number, y: number, r: number, color: string, alpha = 1) {
  const g = p.ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  p.ctx.save();
  p.ctx.globalAlpha = alpha;
  p.ctx.globalCompositeOperation = 'lighter';
  p.ctx.fillStyle = g;
  p.ctx.fillRect(x - r, y - r, r * 2, r * 2);
  p.ctx.restore();
}

/** a closed polygon as a path */
export function poly(points: number[][]) {
  const path = new Path2D();
  points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
  path.closePath();
  const xs = points.map((q) => q[0]);
  const ys = points.map((q) => q[1]);
  return withBox(path, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
}

/** slanted rain streaks over the whole plate */
export function rain(p: Pen, count: number, slant: number, len: number, alpha: number) {
  const { ctx } = p;
  ctx.strokeStyle = inkA(p, alpha);
  ctx.lineWidth = p.lw * 0.7;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const x = p.r() * (p.w + len) - len * slant;
    const y = p.r() * p.h;
    const l = len * (0.5 + p.r());
    ctx.moveTo(x, y);
    ctx.lineTo(x + l * slant, y + l);
  }
  ctx.stroke();
}
