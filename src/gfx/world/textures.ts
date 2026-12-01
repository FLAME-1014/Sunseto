/** Painted canvas textures for the procedural house: tiles, paper screens, panels, wood, plaster. */
import * as THREE from 'three';
import { rng } from '../../model/math';

function canvasTex(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void, repeat = true, color = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

const cache = new Map<string, THREE.Texture>();
const once = (k: string, make: () => THREE.Texture) => cache.get(k) ?? (cache.set(k, make()), cache.get(k)!);

/** one kawara tile per repeat: a rounded channel lit along its crown, a dark course line below */
export const tileTex = () =>
  once('tile', () =>
    canvasTex(64, 64, (g) => {
      const x = g.createLinearGradient(0, 0, 64, 0);
      x.addColorStop(0, '#2c2c3a');
      x.addColorStop(0.3, '#5d5f74');
      x.addColorStop(0.5, '#7a7c90');
      x.addColorStop(0.7, '#5d5f74');
      x.addColorStop(1, '#2c2c3a');
      g.fillStyle = x;
      g.fillRect(0, 0, 64, 64);
      const y = g.createLinearGradient(0, 0, 0, 64);
      y.addColorStop(0, 'rgba(0,0,0,0)');
      y.addColorStop(0.82, 'rgba(0,0,0,0.05)');
      y.addColorStop(0.9, 'rgba(10,10,20,0.6)');
      y.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = y;
      g.fillRect(0, 0, 64, 64);
    }),
  );

/** shoji: washi paper behind a kumiko lattice of thin dark wood */
export const shojiTex = () =>
  once('shoji', () =>
    canvasTex(128, 256, (g) => {
      const p = g.createLinearGradient(0, 0, 0, 256);
      p.addColorStop(0, '#fff1d6');
      p.addColorStop(1, '#f3d9b0');
      g.fillStyle = p;
      g.fillRect(0, 0, 128, 256);
      g.fillStyle = '#2a1a12';
      for (let i = 0; i <= 4; i++) g.fillRect(i * 32 - 2, 0, 4, 256);
      for (let j = 0; j <= 8; j++) g.fillRect(0, j * 32 - 2, 128, 4);
      g.fillRect(0, 0, 128, 7);
      g.fillRect(0, 249, 128, 7);
    }, false),
  );

/** koshi: close vertical slats in front of a lit room */
export const koshiTex = () =>
  once('koshi', () =>
    canvasTex(128, 256, (g) => {
      g.fillStyle = '#f4d8a8';
      g.fillRect(0, 0, 128, 256);
      g.fillStyle = '#2e1d14';
      for (let i = 0; i < 16; i++) g.fillRect(i * 8, 0, 4.5, 256);
      g.fillRect(0, 0, 128, 10);
      g.fillRect(0, 120, 128, 6);
      g.fillRect(0, 246, 128, 10);
    }, false),
  );

/** the noren over the entrance: indigo cloth with the sunset mark */
export const norenTex = () =>
  once('noren', () =>
    canvasTex(256, 160, (g) => {
      g.fillStyle = '#20264a';
      g.fillRect(0, 0, 256, 160);
      g.fillStyle = '#e8643a';
      g.beginPath();
      g.arc(128, 70, 26, Math.PI, 0);
      g.fill();
      g.strokeStyle = '#f2e6d6';
      g.lineWidth = 4;
      for (let k = 0; k < 3; k++) {
        g.beginPath();
        for (let x = 92; x <= 164; x += 2) g.lineTo(x, 80 + k * 10 + Math.sin(x / 6) * 2.4);
        g.stroke();
      }
      g.fillStyle = '#141832';
      g.fillRect(126, 0, 4, 160);
    }, false),
  );

/** solar panel: dark cells, silver busbars and an aluminium frame */
export const panelTex = (cols = 6, rows = 10) =>
  once(`panel${cols}x${rows}`, () =>
    canvasTex(cols * 24 + 12, rows * 24 + 12, (g) => {
      const W = cols * 24 + 12;
      const H = rows * 24 + 12;
      g.fillStyle = '#c9ccd6';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#0f1424';
      g.fillRect(5, 5, W - 10, H - 10);
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++) {
          const x = 7 + i * 24;
          const y = 7 + j * 24;
          const c = g.createLinearGradient(x, y, x + 22, y + 22);
          c.addColorStop(0, '#26304f');
          c.addColorStop(1, '#141b33');
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(x + 3, y);
          g.lineTo(x + 19, y);
          g.lineTo(x + 22, y + 3);
          g.lineTo(x + 22, y + 19);
          g.lineTo(x + 19, y + 22);
          g.lineTo(x + 3, y + 22);
          g.lineTo(x, y + 19);
          g.lineTo(x, y + 3);
          g.fill();
          g.fillStyle = 'rgba(190,200,220,0.35)';
          g.fillRect(x + 7, y, 1, 22);
          g.fillRect(x + 15, y, 1, 22);
        }
    }, false),
  );

/** plaster, wood and gravel share one noise painter */
function noisy(base: string, spread: number, seed: number, streak = 0) {
  return (g: CanvasRenderingContext2D) => {
    const r = rng(seed);
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      const a = (r() - 0.5) * spread;
      g.fillStyle = a > 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${-a})`;
      if (streak) g.fillRect(r() * 256, r() * 256, 1 + r() * 1.5, 8 + r() * streak);
      else g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
    }
  };
}

export const plasterTex = () => once('plaster', () => canvasTex(256, 256, noisy('#efe3cf', 0.08, 3)));
export const woodTex = () => once('wood', () => canvasTex(256, 256, noisy('#4a3020', 0.16, 5, 40)));
export const gravelTex = () => once('gravel', () => canvasTex(256, 256, noisy('#8a7f78', 0.3, 7)));
