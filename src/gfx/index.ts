/**
 * Drawing runtime. One shared WebGL renderer draws every live view in turn and copies the pixels
 * into the view's own canvas, so the page never holds more than one GL context. Views are built
 * when they come near the screen and only drawn while visible.
 */
import { progress } from '../model/math';
import type { ScrollEngine, Tracked } from '../scroll/engine';
import type { Draw2D, GLView, ViewFrame } from './types';

interface Slot {
  el: HTMLElement;
  kind: string;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D | null;
  tracked: Tracked;
  visible: boolean;
  cssW: number;
  cssH: number;
  drawnAt: string;
  gl?: GLView;
  building?: boolean;
}

const GL_KINDS = new Set(['hero', 'home-dusk', 'battery-wall', 'aerial', 'battery-alley', 'farm-dusk', 'storm', 'iso', 'sea-phone', 'sea-price', 'sea-footer']);

export async function startGfx(engine: ScrollEngine, opts: { reduced: boolean; webgl: boolean }) {
  const slots: Slot[] = [...document.querySelectorAll<HTMLElement>('.view[data-view]')].map((el) => {
    const canvas = el.querySelector('canvas')!;
    return { el, kind: el.dataset.view!, canvas, ctx: null, tracked: engine.add(el), visible: false, cssW: 0, cssH: 0, drawnAt: '' };
  });
  const pinEl = document.querySelector<HTMLElement>('.hiw-pin');
  const pin = pinEl ? engine.add(pinEl) : null;
  engine.measure();

  const sized = new ResizeObserver((entries) => {
    for (const e of entries) {
      const s = slots.find((x) => x.el === e.target);
      if (s) [s.cssW, s.cssH] = [e.contentRect.width, e.contentRect.height];
    }
    kick();
  });
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const s = slots.find((x) => x.el === e.target);
      if (s) s.visible = e.isIntersecting;
    }
    kick();
  }, { rootMargin: '15% 0px' });
  const etch = import('./etch/index');
  let gl: typeof import('./gl') | null = null;
  let shared: import('./gl').Shared | null = null;
  if (opts.webgl) {
    try {
      gl = await import('./gl');
      shared = gl.createShared(() => {
        shared = null;
        for (const s of slots) if (GL_KINDS.has(s.kind)) s.el.classList.remove('live');
        document.documentElement.classList.add('no-webgl');
      });
    } catch {
      shared = null;
    }
  }
  if (!shared) document.documentElement.classList.add('no-webgl');

  const t0 = performance.now();
  let quality = engine.vw <= 900 ? 0.85 : 1;
  let raf = 0;
  const times: number[] = [];

  const frameOf = (s: Slot, w: number, h: number): ViewFrame => {
    const f = engine.frame(s.tracked);
    const through = progress.through(f.top, f.height, f.vh);
    const pf = pin && s.kind === 'iso' ? engine.frame(pin) : null;
    return {
      w,
      h,
      through,
      enter: progress.enter(f.top, f.vh, 0.3),
      pin: opts.reduced ? 1 : pf ? progress.pinned(pf.top, pf.height, pf.vh) : through,
      t: opts.reduced ? 0 : (performance.now() - t0) / 1000,
      narrow: engine.vw <= 900,
      reduced: opts.reduced,
    };
  };

  /** live drawings scale with the adaptive quality; engravings stay crisp at up to 2x */
  const pixelSize = (s: Slot, dpr = Math.min(devicePixelRatio || 1, 1.5) * quality) => {
    let w = Math.max(1, Math.round(s.cssW * dpr));
    let h = Math.max(1, Math.round(s.cssH * dpr));
    const cap = 2.4e6;
    if (w * h > cap) {
      const k = Math.sqrt(cap / (w * h));
      w = Math.round(w * k);
      h = Math.round(h * k);
    }
    if (s.canvas.width !== w || s.canvas.height !== h) {
      s.canvas.width = w;
      s.canvas.height = h;
      s.drawnAt = '';
    }
    return [w, h] as const;
  };

  const tick = () => {
    raf = 0;
    const start = performance.now();
    let animating = false;
    for (const s of slots) {
      if (!s.visible || !s.cssW || !s.cssH) continue;
      if (!GL_KINDS.has(s.kind)) {
        draw2d(s);
        continue;
      }
      if (!shared || !gl) continue;
      if (!s.gl) {
        build(s);
        continue;
      }
      const [w, h] = pixelSize(s);
      s.ctx ??= s.canvas.getContext('2d');
      if (!s.ctx) continue;
      shared.draw(s.gl, frameOf(s, w, h), s.ctx);
      s.el.classList.add('live');
      animating = !opts.reduced;
    }
    if (animating) {
      times.push(performance.now() - start);
      if (times.length >= 40) {
        const avg = times.reduce((a, b) => a + b, 0) / times.length;
        times.length = 0;
        if (avg > 14 && quality > 0.5) quality = Math.max(0.5, quality * 0.85);
        else if (avg < 6 && quality < 1) quality = Math.min(1, quality * 1.08);
      }
    }
    if (animating || slots.some((s) => s.visible && s.building)) kick();
  };

  const kick = () => {
    if (!raf && !document.hidden) raf = requestAnimationFrame(tick);
  };

  const build = (s: Slot) => {
    if (s.building || !gl) return;
    s.building = true;
    gl.buildView(s.kind, s.el).then((v) => {
      s.gl = v;
      s.building = false;
      kick();
    });
  };

  const draw2d = (s: Slot) => {
    const [w, h] = pixelSize(s, Math.min(devicePixelRatio || 1, 2));
    const key = `${w}x${h}`;
    if (s.drawnAt === key || s.building) return;
    s.building = true;
    etch.then((m) => {
      const fn: Draw2D | undefined = m.ETCHINGS[s.kind];
      s.ctx ??= s.canvas.getContext('2d');
      if (fn && s.ctx) {
        fn(s.ctx, s.canvas.width, s.canvas.height);
        s.el.classList.add('live');
      }
      s.drawnAt = key;
      s.building = false;
    });
  };

  // observe only now: their first callbacks call kick(), which must exist by then
  for (const s of slots) {
    sized.observe(s.el);
    seen.observe(s.el);
  }
  engine.onFrame(kick);
  document.addEventListener('visibilitychange', kick);
  document.addEventListener('sunseto:redraw', kick);
  kick();
}
