/**
 * Scroll engine: measures every tracked element once (and again on resize), then on each scroll
 * frame hands effects the element's position from the cache, so effects never read layout.
 */

export interface Frame {
  /** element top relative to the viewport, from cached layout */
  top: number;
  height: number;
  vh: number;
  vw: number;
  y: number;
}

export interface Tracked {
  el: HTMLElement;
  docTop: number;
  height: number;
  fn?: (f: Frame) => void;
}

/** sticky containers: elements inside them are measured at their natural (un-stuck) position */
const STICKY = '.hiw-intro, .hiw-card';

function docTop(el: HTMLElement, y: number): number {
  const r = el.getBoundingClientRect();
  const sticky = el.closest<HTMLElement>(STICKY);
  if (!sticky || getComputedStyle(sticky).position !== 'sticky') return r.top + y;
  const parent = sticky.parentElement as HTMLElement;
  let natural = parent.getBoundingClientRect().top + y;
  for (let p = sticky.previousElementSibling; p; p = p.previousElementSibling) natural += p.getBoundingClientRect().height;
  return natural + (r.top - sticky.getBoundingClientRect().top);
}

export class ScrollEngine {
  readonly items: Tracked[] = [];
  private frameFns: ((y: number, vh: number) => void)[] = [];
  private pending = false;
  y = 0;
  vh = 1;
  vw = 1;

  constructor(readonly reduced: boolean) {}

  /** follow an element; `fn` runs on every scroll frame with its cached position */
  add(el: HTMLElement, fn?: (f: Frame) => void): Tracked {
    const t: Tracked = { el, docTop: 0, height: 0, fn };
    this.items.push(t);
    return t;
  }

  /** run on every scroll frame after the effects (navigation state, drawings) */
  onFrame(fn: (y: number, vh: number) => void) {
    this.frameFns.push(fn);
  }

  frame(t: Tracked): Frame {
    return { top: t.docTop - this.y, height: t.height, vh: this.vh, vw: this.vw, y: this.y };
  }

  measure = () => {
    this.y = window.scrollY;
    this.vh = window.innerHeight || 1;
    this.vw = document.documentElement.clientWidth || 1;
    for (const t of this.items) {
      t.docTop = docTop(t.el, this.y);
      t.height = t.el.offsetHeight;
    }
    this.run();
  };

  request = () => {
    if (this.pending) return;
    this.pending = true;
    requestAnimationFrame(this.run);
  };

  run = () => {
    this.pending = false;
    this.y = window.scrollY;
    for (const t of this.items) t.fn?.(this.frame(t));
    for (const fn of this.frameFns) fn(this.y, this.vh);
  };

  start() {
    this.measure();
    addEventListener('scroll', this.request, { passive: true });
    let rz = 0;
    const remeasure = () => {
      cancelAnimationFrame(rz);
      rz = requestAnimationFrame(this.measure);
    };
    addEventListener('resize', remeasure);
    new ResizeObserver(remeasure).observe(document.body);
    document.fonts?.ready.then(remeasure);
  }
}

/** write a CSS custom property only when its value changed */
const last = new WeakMap<HTMLElement, Record<string, string>>();
export function setVar(el: HTMLElement, name: string, value: number, unit = '', digits = 4) {
  const v = `${value.toFixed(digits)}${unit}`;
  let rec = last.get(el);
  if (!rec) last.set(el, (rec = {}));
  if (rec[name] === v) return;
  rec[name] = v;
  el.style.setProperty(name, v);
}
