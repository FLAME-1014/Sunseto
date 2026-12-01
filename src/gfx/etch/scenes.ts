/** The three engravings of "Why now": a calm Kyoto street, the same street in a storm, roofs at sunrise. */
import { machiya, pagoda, pole, roofAbove } from './buildings';
import { fill, glow, ground, hatch, inkA, makePen, poly, rain, rings, skyLines, stroke, withBox, type Pen } from './pen';

/** a cloud of fine dots, for blossom and foliage */
export function stipple(p: Pen, cx: number, cy: number, rx: number, ry: number, n: number, alpha: number, color = p.ink) {
  const { ctx } = p;
  ctx.fillStyle = `rgba(${color},${alpha})`;
  for (let i = 0; i < n; i++) {
    const a = p.r() * Math.PI * 2;
    const k = Math.sqrt(p.r());
    const s = p.lw * (0.6 + p.r() * 1.2);
    ctx.fillRect(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, s, s);
  }
}

function hillsAt(p: Pen, y: number, amp: number, alpha: number, seed = 1) {
  const pts: number[][] = [[0, p.h]];
  for (let i = 0; i <= 40; i++) {
    const x = (i / 40) * p.w;
    pts.push([x, y - amp * (0.5 + 0.35 * Math.sin(i * 0.37 + seed) + 0.15 * Math.sin(i * 1.3 + seed * 2))]);
  }
  pts.push([p.w, p.h]);
  const path = poly(pts);
  fill(p, path, '#140a16');
  hatch(p, path, 0, Math.max(2, p.u * 0.5), alpha);
  stroke(p, path, alpha * 1.4);
}

/** rows of townhouses either side of a street running to the horizon */
function street(p: Pen, horizon: number, lit: number) {
  const { w, h } = p;
  const vp = [w * 0.5, horizon + h * 0.06];
  const road = poly([[w * 0.36, h], [w * 0.64, h], [vp[0] + w * 0.02, vp[1]], [vp[0] - w * 0.02, vp[1]]]);
  fill(p, road, '#170d18');
  hatch(p, road, 0, Math.max(2, p.u * 0.7), 0.16);
  const rows: [number, number, number, number][] = [
    [0.66, 0.075, 0.055, 0.0], [0.72, 0.11, 0.08, 0.34], [0.82, 0.17, 0.12, 0.31], [1.0, 0.27, 0.19, 0.24],
  ];
  for (const [gy, hh, ww, gap] of rows) {
    const bw = ww * w;
    for (let x = bw / 2 - p.r() * bw; x < w + bw; x += bw * 1.02) {
      if (gap && Math.abs(x - w / 2) < gap * w) continue;
      machiya(p, x, gy * h, bw, hh * h, p.r() < lit ? 0.5 + p.r() * 0.5 : 0);
    }
  }
}

export function etchTown(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const p = makePen(ctx, w, h, 12, '255,214,204');
  ground(p, [[0, '#0b0a1c'], [0.3, '#1a1432'], [0.5, '#44223e'], [0.62, '#a4483a'], [0.68, '#6a2a30'], [0.8, '#1a0e14'], [1, '#0a070c']]);
  glow(p, w * 0.5, h * 0.6, w * 0.55, 'rgba(255,128,80,0.45)');
  skyLines(p, h * 0.04, h * 0.58, p.u * 2.4, p.u * 0.9, 0.12);
  hillsAt(p, h * 0.6, h * 0.08, 0.2, 2);
  pagoda(p, w * 0.27, h * 0.68, h * 0.46);
  stipple(p, w * 0.83, h * 0.52, h * 0.16, h * 0.1, 2400, 0.5, '255,196,210');
  street(p, h * 0.58, 0.45);
}

export function etchRain(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const p = makePen(ctx, w, h, 31, '206,216,255');
  ground(p, [[0, '#0a0e1e'], [0.4, '#171a34'], [0.7, '#2e2040'], [1, '#140c16']]);
  skyLines(p, h * 0.02, h * 0.56, p.u * 2, p.u * 1, 0.08);
  hillsAt(p, h * 0.6, h * 0.05, 0.14, 5);
  street(p, h * 0.58, 0.05);
  // the pole and its wires across the sky
  const tops = pole(p, w * 0.3, h * 0.94, h * 0.86);
  const { ctx: c } = p;
  c.strokeStyle = inkA(p, 0.45);
  c.lineWidth = p.lw;
  c.beginPath();
  tops.forEach(([x, y], i) => {
    c.moveTo(x, y);
    c.quadraticCurveTo(w * 0.66, y + h * 0.1, w * 1.05, y - h * (0.02 + i * 0.03));
    c.moveTo(x, y);
    c.quadraticCurveTo(w * 0.12, y + h * 0.06, -w * 0.05, y + h * (0.02 + i * 0.02));
  });
  c.stroke();
  // a paper lantern still lit, and its light on the wet street
  const lx = w * 0.63;
  const ly = h * 0.44;
  const lr = h * 0.045;
  glow(p, lx, ly, h * 0.3, 'rgba(255,160,90,0.45)');
  const lantern = new Path2D();
  lantern.ellipse(lx, ly, lr * 0.78, lr, 0, 0, Math.PI * 2);
  fill(p, lantern, 'rgba(255,186,120,0.92)');
  c.strokeStyle = 'rgba(120,50,30,0.6)';
  c.beginPath();
  for (let k = -2; k <= 2; k++) c.ellipse(lx, ly, Math.abs(k) * lr * 0.18 + 0.5, lr, 0, 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < 60; i++) {
    const x = lx + (p.r() - 0.5) * h * 0.12;
    const y = h * (0.84 + p.r() * 0.14);
    c.strokeStyle = `rgba(255,190,130,${0.12 + p.r() * 0.3})`;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y + h * (0.01 + p.r() * 0.03));
    c.stroke();
  }
  // a walker under an umbrella
  const fx = w * 0.7;
  const fy = h * 0.92;
  const fh = h * 0.2;
  const body = poly([[fx - fh * 0.07, fy], [fx + fh * 0.07, fy], [fx + fh * 0.05, fy - fh * 0.62], [fx - fh * 0.05, fy - fh * 0.62]]);
  fill(p, body, '#0c0a14');
  hatch(p, body, 70, 2, 0.3);
  stroke(p, body, 0.4);
  const brolly = new Path2D();
  brolly.moveTo(fx - fh * 0.32, fy - fh * 0.66);
  brolly.quadraticCurveTo(fx, fy - fh * 1.08, fx + fh * 0.32, fy - fh * 0.66);
  brolly.closePath();
  withBox(brolly, fx - fh * 0.32, fy - fh * 0.87, fx + fh * 0.32, fy - fh * 0.66);
  fill(p, brolly, '#0e0c18');
  hatch(p, brolly, 90, 2.2, 0.34);
  stroke(p, brolly, 0.55);
  rain(p, Math.round((w * h) / 900), 0.16, h * 0.05, 0.22);
  rain(p, Math.round((w * h) / 4000), 0.16, h * 0.12, 0.12);
}

export function etchAerial(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const p = makePen(ctx, w, h, 47, '255,220,206');
  ground(p, [[0, '#120a24'], [0.22, '#3a1a44'], [0.34, '#9a3e4a'], [0.4, '#f09048'], [0.43, '#6a2c2c'], [0.7, '#20101a'], [1, '#0c070c']]);
  const sx = w * 0.78;
  const sy = h * 0.41;
  glow(p, sx, sy, w * 0.45, 'rgba(255,150,80,0.5)');
  rings(p, sx, sy, h * 0.06, w * 0.6, p.u * 1.4, 0.1);
  skyLines(p, h * 0.03, h * 0.4, p.u * 2.2, p.u * 0.8, 0.12);
  const sun = new Path2D();
  sun.arc(sx, sy, h * 0.045, Math.PI, 0);
  fill(p, sun, 'rgba(255,226,180,0.95)');
  hillsAt(p, h * 0.43, h * 0.03, 0.22, 9);
  const rows = 10;
  for (let k = 0; k < rows; k++) {
    const t = k / (rows - 1);
    const y = h * 0.44 + h * 0.7 * Math.pow(t, 1.55);
    const rw = w * (0.045 + 0.24 * Math.pow(t, 1.25));
    for (let x = -p.r() * rw; x < w + rw; x += rw * (1.08 + p.r() * 0.1)) {
      roofAbove(p, x, y, rw, rw * 0.3, p.r() < 0.25 + t * 0.3);
    }
  }
}
