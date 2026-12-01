/** The engraved tea room behind the consultation call, and the sunrise behind "How it works". */
import { fill, glow, ground, hatch, inkA, makePen, poly, rings, skyLines, stroke, withBox, type Pen } from './pen';

/** rows of overlapping wave arcs, the seigaiha pattern of a kimono */
function seigaiha(p: Pen, path: Path2D, x0: number, y0: number, x1: number, y1: number, size: number, alpha: number) {
  const { ctx } = p;
  ctx.save();
  ctx.clip(path);
  ctx.strokeStyle = inkA(p, alpha);
  ctx.lineWidth = p.lw * 0.8;
  for (let row = 0, y = y0; y < y1 + size; row++, y += size * 0.5) {
    for (let x = x0 - size + (row % 2) * size; x < x1 + size; x += size * 2) {
      for (let k = 4; k >= 1; k--) {
        ctx.beginPath();
        ctx.arc(x, y, (size * k) / 4, Math.PI, 0);
        ctx.fillStyle = '#121d44';
        if (k === 4) ctx.fill();
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/** a figure kneeling, seen from behind */
function sitter(p: Pen, x: number, base: number, H: number, bun: boolean, pattern: 'waves' | 'lattice') {
  const sh = base - H * 0.62;
  const body = new Path2D();
  body.moveTo(x - H * 0.06, sh - H * 0.02);
  body.quadraticCurveTo(x - H * 0.2, sh, x - H * 0.22, sh + H * 0.2);
  body.quadraticCurveTo(x - H * 0.3, base - H * 0.1, x - H * 0.34, base);
  body.lineTo(x + H * 0.34, base);
  body.quadraticCurveTo(x + H * 0.3, base - H * 0.1, x + H * 0.22, sh + H * 0.2);
  body.quadraticCurveTo(x + H * 0.2, sh, x + H * 0.06, sh - H * 0.02);
  body.closePath();
  withBox(body, x - H * 0.34, sh - H * 0.02, x + H * 0.34, base);
  fill(p, body, '#101a3e');
  if (pattern === 'waves') seigaiha(p, body, x - H * 0.35, sh, x + H * 0.35, base, H * 0.07, 0.5);
  else {
    hatch(p, body, 60, Math.max(2, H * 0.03), 0.4);
    hatch(p, body, 120, Math.max(2, H * 0.03), 0.4);
  }
  stroke(p, body, 0.7, 1.2);
  const obi = poly([[x - H * 0.25, base - H * 0.36], [x + H * 0.25, base - H * 0.36], [x + H * 0.27, base - H * 0.27], [x - H * 0.27, base - H * 0.27]]);
  fill(p, obi, '#1c2c66');
  hatch(p, obi, 0, Math.max(1.5, H * 0.008), 0.6);
  stroke(p, obi, 0.7);
  const head = new Path2D();
  head.ellipse(x, sh - H * 0.11, H * 0.075, H * 0.09, 0, 0, Math.PI * 2);
  if (bun) head.ellipse(x, sh - H * 0.21, H * 0.05, H * 0.04, 0, 0, Math.PI * 2);
  withBox(head, x - H * 0.075, sh - H * 0.25, x + H * 0.075, sh - H * 0.02);
  fill(p, head, '#070b1c');
  hatch(p, head, 80, Math.max(1.5, H * 0.006), 0.45);
  stroke(p, head, 0.6);
}

export function etchRoom(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const p = makePen(ctx, w, h, 5, '196,212,255');
  ground(p, [[0, '#0d1838'], [0.55, '#2b4686'], [1, '#0e1633']]);
  const floor = h * 0.62;
  hatch(p, poly([[0, 0], [w, 0], [w, floor], [0, floor]]), 90, Math.max(2, p.u * 0.6), 0.14);
  // the window the panels are seen through
  const win = [w * 0.286, h * 0.095, w * 0.746, h * 0.385];
  const frame = poly([[win[0] - w * 0.04, win[1] - h * 0.03], [win[2] + w * 0.04, win[1] - h * 0.03], [win[2] + w * 0.04, win[3] + h * 0.04], [win[0] - w * 0.04, win[3] + h * 0.04]]);
  fill(p, frame, '#0b1430');
  hatch(p, frame, 0, Math.max(2, p.u * 0.5), 0.35);
  const sky = poly([[win[0], win[1]], [win[2], win[1]], [win[2], win[3]], [win[0], win[3]]]);
  fill(p, sky, 'rgba(160,190,255,0.55)');
  stroke(p, frame, 0.6);
  // a beam of afternoon light from the window across the mats
  const beam = poly([[win[0], win[3]], [win[2], win[3]], [w * 0.98, h], [w * 0.12, h]]);
  p.ctx.save();
  p.ctx.globalCompositeOperation = 'lighter';
  fill(p, beam, 'rgba(120,150,230,0.12)');
  p.ctx.restore();
  // the alcove with a hanging scroll, and shoji on the right
  const alcove = poly([[0, h * 0.08], [w * 0.2, h * 0.08], [w * 0.2, floor], [0, floor]]);
  fill(p, alcove, '#0a1230');
  hatch(p, alcove, 0, Math.max(2, p.u * 0.4), 0.2);
  stroke(p, alcove, 0.5);
  const scroll = poly([[w * 0.07, h * 0.14], [w * 0.14, h * 0.14], [w * 0.14, h * 0.5], [w * 0.07, h * 0.5]]);
  fill(p, scroll, 'rgba(170,190,240,0.4)');
  stroke(p, scroll, 0.7);
  const sun = new Path2D();
  sun.arc(w * 0.105, h * 0.24, w * 0.022, 0, Math.PI * 2);
  fill(p, sun, 'rgba(230,90,90,0.7)');
  const shoji = poly([[w * 0.82, h * 0.04], [w, h * 0.04], [w, floor], [w * 0.82, floor]]);
  fill(p, shoji, 'rgba(150,175,240,0.28)');
  hatch(p, shoji, 0, (floor - h * 0.04) / 9, 0.55, 1.2);
  hatch(p, shoji, 90, w * 0.045, 0.55, 1.2);
  stroke(p, shoji, 0.7, 1.4);
  // tatami running towards the window
  const mats = poly([[0, floor], [w, floor], [w, h], [0, h]]);
  fill(p, mats, '#14224e');
  hatch(p, mats, 0, Math.max(2, p.u * 0.35), 0.2);
  const { ctx: c } = p;
  c.strokeStyle = inkA(p, 0.5);
  c.lineWidth = p.lw * 1.4;
  c.beginPath();
  for (let k = -3; k <= 3; k++) {
    c.moveTo(w * 0.5 + k * w * 0.16, floor);
    c.lineTo(w * 0.5 + k * w * 0.42, h);
  }
  for (const t of [0.12, 0.42]) {
    c.moveTo(0, floor + (h - floor) * t);
    c.lineTo(w, floor + (h - floor) * t);
  }
  c.stroke();
  // tea on a low table between them
  const table = poly([[w * 0.36, h * 0.7], [w * 0.64, h * 0.7], [w * 0.68, h * 0.75], [w * 0.32, h * 0.75]]);
  fill(p, table, '#0c1534');
  hatch(p, table, 0, 2, 0.4);
  stroke(p, table, 0.7);
  for (const cx of [0.44, 0.56]) {
    const cup = new Path2D();
    cup.ellipse(w * cx, h * 0.715, w * 0.014, h * 0.006, 0, 0, Math.PI * 2);
    stroke(p, cup, 0.8);
  }
  const pot = new Path2D();
  pot.arc(w * 0.5, h * 0.7, w * 0.022, Math.PI, 0);
  withBox(pot, w * 0.478, h * 0.7 - w * 0.022, w * 0.522, h * 0.7);
  fill(p, pot, '#0a1230');
  hatch(p, pot, 90, 2, 0.5);
  stroke(p, pot, 0.8);
  sitter(p, w * 0.34, h * 1.0, h * 0.42, true, 'waves');
  sitter(p, w * 0.68, h * 1.0, h * 0.44, false, 'lattice');
  glow(p, (win[0] + win[2]) / 2, win[3], w * 0.5, 'rgba(120,150,255,0.18)');
}

export function etchSunrise(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const p = makePen(ctx, w, h, 3, '255,210,196');
  ground(p, [[0, '#2a1826'], [0.34, '#3e2030'], [0.56, '#5e2e36'], [0.64, '#8a4a3e'], [0.66, '#2a1a22'], [1, '#1a1016']]);
  const hy = h * 0.655;
  glow(p, w * 0.5, hy, w * 0.5, 'rgba(255,140,90,0.35)');
  rings(p, w * 0.5, hy, h * 0.1, Math.hypot(w, h) * 0.7, p.u * 1.8, 0.06);
  skyLines(p, h * 0.04, hy - h * 0.01, p.u * 3, p.u * 1.2, 0.07);
  const sun = new Path2D();
  sun.arc(w * 0.5, hy, h * 0.06, Math.PI, 0);
  fill(p, sun, 'rgba(255,196,150,0.75)');
  const sea = poly([[0, hy], [w, hy], [w, h], [0, h]]);
  fill(p, sea, '#1c1118');
  skyLines(p, hy + 2, h, p.u * 0.6, p.u * 2.6, 0.1);
  const { ctx: c } = p;
  c.strokeStyle = 'rgba(255,190,140,0.4)';
  c.lineWidth = p.lw * 1.2;
  c.beginPath();
  for (let y = hy + p.u; y < h; y += p.u * (0.8 + (y - hy) / h * 3)) {
    const half = h * 0.05 * (1 + (y - hy) / (h - hy)) * (0.4 + p.r() * 0.6);
    c.moveTo(w * 0.5 - half, y);
    c.lineTo(w * 0.5 + half, y);
  }
  c.stroke();
}
