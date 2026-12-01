/** Scroll-bound text: headings rise line by line, short titles resolve out of scrambled letters. */
import { progress, range, rng, smooth } from '../model/math';
import { setVar, type ScrollEngine } from './engine';

/** headings split into .line spans rise into place as they enter, and sink back when scrolled away */
export function lineReveals(engine: ScrollEngine) {
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    if (el.closest('#hero')) return; // the hero title plays once on load instead
    const lines = [...el.querySelectorAll<HTMLElement>('.line')];
    const step = Math.min(0.14, 0.5 / Math.max(1, lines.length));
    engine.add(el, (f) => {
      const p = progress.enter(f.top, f.vh, 0.35);
      lines.forEach((l, i) => setVar(l, '--r', smooth(p, i * step, i * step + 0.55), '', 3));
    });
  });
  document.querySelectorAll<HTMLElement>('[data-reveal-fade]').forEach((el) => {
    engine.add(el, (f) => {
      setVar(el, '--fade', smooth(progress.enter(f.top, f.vh, 0.4), 0.15, 0.8), '', 3);
    });
  });
}

const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ01#%*+=/<>';

/**
 * Title letters settle one by one as the row scrolls in. The readable title stays in the
 * accessibility tree; only the decorative copy scrambles.
 */
export function scrambles(engine: ScrollEngine) {
  document.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el, n) => {
    const rows = el.innerHTML.split(/<br\s*\/?>/i).map((h) => {
      const t = document.createElement('span');
      t.innerHTML = h;
      return t.textContent ?? '';
    });
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = rows.join(' ');
    const vis = document.createElement('span');
    vis.setAttribute('aria-hidden', 'true');
    const r = rng(97 + n * 13);
    const chars: { span: HTMLSpanElement; ch: string; at: number; shown: string }[] = [];
    rows.forEach((row, i) => {
      if (i) vis.appendChild(document.createElement('br'));
      for (const ch of row) {
        const span = document.createElement('span');
        span.className = 'sc';
        span.textContent = ch;
        vis.appendChild(span);
        if (ch.trim()) chars.push({ span, ch, at: r() * 0.62, shown: ch });
      }
    });
    el.replaceChildren(sr, vis);
    engine.add(el, (f) => {
      const p = range(progress.enter(f.top, f.vh, 0.45), 0, 1);
      const tick = Math.floor(f.y / 24);
      chars.forEach((c, i) => {
        const local = (p - c.at) / 0.34;
        const glyph = local >= 1 ? c.ch : GLYPHS[(i * 7 + tick * 3) % GLYPHS.length];
        if (glyph !== c.shown) {
          c.span.textContent = glyph;
          c.shown = glyph;
        }
        const o = local >= 1 ? '1' : local > 0 ? '0.55' : '0.12';
        if (c.span.style.opacity !== o) c.span.style.opacity = o;
      });
    });
  });
}
