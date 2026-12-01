/** Engraved buildings: machiya facades, a pagoda, roofs seen from above and a street pole. */
import { fill, glow, hatch, inkA, poly, stroke, withBox, type Pen } from './pen';

const DARK = '#120a14';

/** a kawara roof in elevation with lifted eaves; returns the roof path */
export function roofElev(p: Pen, x: number, y: number, w: number, rh: number, tone = 0.42) {
  const o = w * 0.08;
  const path = new Path2D();
  path.moveTo(x - w / 2 - o, y + rh * 0.08);
  path.quadraticCurveTo(x - w / 2, y - rh * 0.05, x - w * 0.3, y - rh * 0.8);
  path.lineTo(x - w * 0.28, y - rh);
  path.lineTo(x + w * 0.28, y - rh);
  path.lineTo(x + w * 0.3, y - rh * 0.8);
  path.quadraticCurveTo(x + w / 2, y - rh * 0.05, x + w / 2 + o, y + rh * 0.08);
  path.closePath();
  withBox(path, x - w / 2 - o, y - rh, x + w / 2 + o, y + rh * 0.08);
  fill(p, path, DARK);
  hatch(p, path, 90, Math.max(1.6, w / 70), tone);
  hatch(p, path, 0, Math.max(3, rh / 5), tone * 0.5);
  stroke(p, path, 0.7);
  const ridge = poly([[x - w * 0.3, y - rh - rh * 0.12], [x + w * 0.3, y - rh - rh * 0.12], [x + w * 0.3, y - rh + rh * 0.05], [x - w * 0.3, y - rh + rh * 0.05]]);
  fill(p, ridge, DARK);
  hatch(p, ridge, 0, 1.6, 0.5);
  stroke(p, ridge, 0.6);
  return path;
}

/** a two-storey townhouse front: lattice below, a plaster band with a mushiko window above */
export function machiya(p: Pen, x: number, ground: number, w: number, h: number, lit = 0) {
  const top = ground - h;
  const body = poly([[x - w / 2, ground], [x + w / 2, ground], [x + w / 2, top], [x - w / 2, top]]);
  fill(p, body, DARK);
  hatch(p, body, 90, Math.max(2, w / 46), 0.32);
  hatch(p, body, 0, Math.max(2.5, h / 30), 0.12);
  stroke(p, body, 0.55);
  // the lower lattice and its lit room
  const lh = h * 0.48;
  const lat = poly([[x - w * 0.42, ground], [x + w * 0.42, ground], [x + w * 0.42, ground - lh], [x - w * 0.42, ground - lh]]);
  if (lit > 0) {
    fill(p, lat, `rgba(255,${150 + lit * 40},${80 + lit * 30},${0.55 * lit})`);
    glow(p, x, ground - lh / 2, w * 0.6, 'rgba(255,170,100,0.5)', lit * 0.7);
  }
  const { ctx } = p;
  ctx.strokeStyle = lit > 0 ? 'rgba(30,12,16,0.85)' : inkA(p, 0.55);
  ctx.lineWidth = p.lw * 1.1;
  ctx.beginPath();
  for (let k = x - w * 0.42; k <= x + w * 0.42; k += Math.max(2.5, w / 26)) {
    ctx.moveTo(k, ground);
    ctx.lineTo(k, ground - lh);
  }
  ctx.stroke();
  stroke(p, lat, 0.6);
  // the eave roof between the storeys, then the main roof
  roofElev(p, x, ground - lh - h * 0.04, w * 1.02, h * 0.16, 0.5);
  const win = poly([[x - w * 0.3, top + h * 0.12], [x + w * 0.3, top + h * 0.12], [x + w * 0.3, top + h * 0.3], [x - w * 0.3, top + h * 0.3]]);
  fill(p, win, DARK);
  hatch(p, win, 90, Math.max(2, w / 30), 0.6);
  stroke(p, win, 0.5);
  roofElev(p, x, top, w * 1.08, h * 0.34);
}

/** a five-storey pagoda */
export function pagoda(p: Pen, x: number, ground: number, s: number) {
  let y = ground;
  const spire = poly([[x - s * 0.012, y - s * 1.0], [x + s * 0.012, y - s * 1.0], [x + s * 0.012, y - s * 0.72], [x - s * 0.012, y - s * 0.72]]);
  for (let i = 0; i < 5; i++) {
    const k = 1 - i * 0.12;
    const bh = s * 0.075;
    const body = poly([[x - s * 0.11 * k, y], [x + s * 0.11 * k, y], [x + s * 0.11 * k, y - bh], [x - s * 0.11 * k, y - bh]]);
    fill(p, body, DARK);
    hatch(p, body, 90, 2, 0.4);
    stroke(p, body, 0.5);
    y -= bh;
    roofElev(p, x, y + s * 0.01, s * 0.36 * k, s * 0.06);
    y -= s * 0.055;
  }
  fill(p, spire, DARK);
  stroke(p, spire, 0.6);
  const { ctx } = p;
  ctx.strokeStyle = inkA(p, 0.6);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ry = ground - s * (0.74 + i * 0.03);
    ctx.moveTo(x - s * 0.03, ry);
    ctx.lineTo(x + s * 0.03, ry);
  }
  ctx.stroke();
}

/** a hipped roof seen from above and in front: ridge at y, front eave at y + d */
export function roofAbove(p: Pen, x: number, y: number, w: number, d: number, panels = false) {
  const r = w * 0.28;
  const back = d * 0.32;
  const front = poly([[x - r, y], [x + r, y], [x + w / 2, y + d], [x - w / 2, y + d]]);
  const rear = poly([[x - r, y], [x + r, y], [x + w / 2, y - back], [x - w / 2, y - back]]);
  const left = poly([[x - r, y], [x - w / 2, y - back], [x - w / 2, y + d]]);
  const right = poly([[x + r, y], [x + w / 2, y - back], [x + w / 2, y + d]]);
  for (const [path, a, gap, t] of [[rear, 90, w / 60, 0.3], [left, 0, d / 9, 0.38], [right, 0, d / 9, 0.38], [front, 90, w / 70, 0.5]] as const) {
    fill(p, path, DARK);
    hatch(p, path, a, Math.max(1.5, gap), t);
    stroke(p, path, 0.6);
  }
  hatch(p, front, 0, Math.max(3, d / 7), 0.22);
  if (!panels) return;
  const cols = 6;
  const rows = 2;
  const pw = (w * 0.5) / cols;
  const ph = (d * 0.62) / rows;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const px = x - w * 0.25 + i * pw;
      const py = y + d * 0.2 + j * ph;
      const cell = poly([[px + 1, py + 1], [px + pw - 1, py + 1], [px + pw - 1, py + ph - 1], [px + 1, py + ph - 1]]);
      fill(p, cell, '#1a2246');
      hatch(p, cell, 0, Math.max(1.5, ph / 5), 0.35);
      stroke(p, cell, 0.75);
    }
}

/** a wooden pole with a crossarm; returns where the wires hang from */
export function pole(p: Pen, x: number, ground: number, h: number) {
  const s = h / 100;
  const shaft = poly([[x - s * 1.4, ground], [x + s * 1.4, ground], [x + s * 0.9, ground - h], [x - s * 0.9, ground - h]]);
  fill(p, shaft, DARK);
  hatch(p, shaft, 0, 2, 0.4);
  stroke(p, shaft, 0.6);
  const arm = poly([[x - s * 14, ground - h * 0.9], [x + s * 14, ground - h * 0.9], [x + s * 14, ground - h * 0.88], [x - s * 14, ground - h * 0.88]]);
  fill(p, arm, DARK);
  stroke(p, arm, 0.6);
  return [-12, -4, 4, 12].map((dx) => [x + s * dx, ground - h * 0.9] as const);
}
