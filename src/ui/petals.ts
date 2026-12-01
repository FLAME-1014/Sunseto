/** Sakura petals drifting over the page; scrolling stirs them like a breeze. Off in reduced motion. */
import { rng } from '../model/math';

interface Petal {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  flip: number;
  vf: number;
  hue: number;
}

export function initPetals(canvas: HTMLCanvasElement | null) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const r = rng(2024);
  let w = 0;
  let h = 0;
  let dpr = 1;
  const petals: Petal[] = [];
  const spawn = (p: Partial<Petal> = {}): Petal => ({
    x: r() * w,
    y: r() * h,
    z: 0.35 + r() * 0.9,
    vx: 8 + r() * 18,
    vy: 14 + r() * 22,
    rot: r() * Math.PI * 2,
    vr: (r() - 0.5) * 1.6,
    flip: r() * Math.PI * 2,
    vf: 1 + r() * 2.2,
    hue: r(),
    ...p,
  });
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const want = w < 700 ? 12 : 24;
    while (petals.length < want) petals.push(spawn());
    petals.length = want;
  };
  resize();
  addEventListener('resize', resize);

  let lastY = scrollY;
  let wind = 0;
  addEventListener('scroll', () => {
    wind += (scrollY - lastY) * 0.9;
    lastY = scrollY;
  }, { passive: true });

  const draw = (p: Petal) => {
    const s = 5.5 * p.z;
    ctx.save();
    ctx.translate(p.x * dpr, p.y * dpr);
    ctx.rotate(p.rot);
    ctx.scale(dpr, dpr * (0.35 + 0.65 * Math.abs(Math.cos(p.flip))));
    ctx.globalAlpha = 0.45 + 0.45 * p.z;
    ctx.fillStyle = p.hue < 0.5 ? '#f7c6cf' : p.hue < 0.85 ? '#f2aebd' : '#fbe1e4';
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.9, -s * 0.7, s * 0.8, s * 0.6, 0, s);
    ctx.bezierCurveTo(-s * 0.8, s * 0.6, -s * 0.9, -s * 0.7, 0, -s);
    ctx.fill();
    ctx.restore();
  };

  let t0 = performance.now();
  let raf = 0;
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - t0) / 1000);
    t0 = now;
    wind *= Math.pow(0.04, dt);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of petals) {
      p.x += (p.vx + Math.sin(now / 1300 + p.hue * 9) * 14) * p.z * dt;
      p.y += p.vy * p.z * dt - wind * p.z * dt * 1.4;
      p.rot += p.vr * dt;
      p.flip += p.vf * dt;
      if (p.y > h + 20) Object.assign(p, spawn({ y: -20 }));
      else if (p.y < -30) Object.assign(p, spawn({ y: h + 10 }));
      if (p.x > w + 20) p.x = -20;
      draw(p);
    }
    raf = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (document.hidden) return;
    t0 = performance.now();
    raf = requestAnimationFrame(tick);
  };
  document.addEventListener('visibilitychange', run);
  run();
}
