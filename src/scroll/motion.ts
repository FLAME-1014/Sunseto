/** Scroll-bound movement. Every value is a pure function of scroll position, so scrolling back reverses it. */
import { progress, range, smooth } from '../model/math';
import { setVar, type ScrollEngine } from './engine';

const $$ = <T extends HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s);

export function motion(engine: ScrollEngine) {
  const narrow = () => engine.vw <= 900;

  // hero: the copy and the panel frame lift away as the house scrolls up
  const hero = $('#hero');
  if (hero) engine.add(hero, (f) => setVar(hero, '--hp', range(-f.top / f.height, 0, 1), '', 4));

  // media columns drift against the grid; ornaments float a little faster
  for (const el of $$('[data-parallax]')) {
    const k = Number(el.dataset.parallax) || 1;
    engine.add(el, (f) => setVar(el, '--par', (progress.through(f.top, f.height, f.vh) - 0.5) * -70 * k, 'px', 1));
  }
  for (const el of $$('[data-float]')) {
    const k = Number(el.dataset.float) || 1;
    engine.add(el, (f) => {
      const t = progress.through(f.top, f.height, f.vh) - 0.5;
      setVar(el, '--fl', t * -150 * k, 'px', 1);
      setVar(el, '--flr', t * 10 * k, 'deg', 2);
    });
  }
  for (const el of $$('[data-drift]')) {
    const k = Number(el.dataset.drift) || 1;
    engine.add(el, (f) => setVar(el, '--dx', (progress.through(f.top, f.height, f.vh) - 0.5) * k * (narrow() ? 0 : 7), 'vw', 2));
  }

  // step 1 phone: rises with the page, settles upright, and the toggle slides to "Switch on"
  const phone = $('.plan-phone');
  if (phone) {
    engine.add(phone, (f) => {
      const t = progress.through(f.top, f.height, f.vh);
      setVar(phone, '--py', (t - 0.5) * -90, 'px', 1);
      setVar(phone, '--prot', (0.5 - t) * 8, 'deg', 2);
      setVar(phone, '--k', smooth(t, 0.42, 0.56), '', 3);
    });
  }

  // step 2: the card is pinned while the install plays out; the drawing reads this value too
  const pin = $('.hiw-pin');
  const card = $('.hiw-card');
  if (pin && card) {
    engine.add(pin, (f) => {
      const p = engine.reduced ? 1 : progress.pinned(f.top, f.height, f.vh);
      setVar(card, '--pin', p, '', 4);
      setVar(card, '--veil', smooth(p, 0.9, 1) * 0.55, '', 3);
    });
  }

  chart(engine);
  map(engine);

  // why now: each engraving eases from a slight push-in to rest
  for (const el of $$('.why-item')) {
    engine.add(el, (f) => setVar(el, '--wp', progress.through(f.top, f.height, f.vh), '', 4));
  }

  // postcards: deeper cards move faster; each postmark lands as its card arrives
  for (const el of $$('[data-depth]')) {
    const d = Number(el.dataset.depth) || 1;
    engine.add(el, (f) => {
      setVar(el, '--py', (progress.through(f.top, f.height, f.vh) - 0.5) * -110 * d * (narrow() ? 0.3 : 1), 'px', 1);
      setVar(el, '--stamped', smooth(progress.enter(f.top, f.vh, 0.4), 0.45, 0.75), '', 3);
    });
  }

  const rect = $('.cta-rect');
  if (rect) {
    engine.add(rect, (f) => {
      const t = progress.through(f.top, f.height, f.vh);
      setVar(rect, '--cy', (t - 0.5) * -80, 'px', 1);
      setVar(rect, '--cs', 0.94 + smooth(t, 0.1, 0.5) * 0.06, '', 4);
    });
  }
}

/** the week's chart: the tray tilts up flat, the lines draw from Sunday, the meter counts to Wednesday */
function chart(engine: ScrollEngine) {
  const fig = $('.chart');
  const stage = $('.chart .stage');
  const kwh = $('.chart .kwh');
  if (!fig || !stage || !kwh) return;
  const to = Number(kwh.dataset.to) || 0;
  const clips = [...fig.querySelectorAll<SVGRectElement>('.chart-clip')];
  const W = Number(clips[0]?.getAttribute('width')) || 360;
  let shown = '';
  engine.add(fig, (f) => {
    const p = engine.reduced ? 1 : progress.enter(f.top, f.vh, 0.3);
    setVar(stage, '--rx', (1 - smooth(p, 0, 0.7)) * 22, 'deg', 2);
    setVar(stage, '--ry', (1 - smooth(p, 0, 0.7)) * -9, 'deg', 2);
    const draw = smooth(p, 0.15, 0.95);
    for (const c of clips) c.setAttribute('width', (W * draw).toFixed(1));
    setVar(stage, '--chip', smooth(p, 0.8, 1), '', 3);
    const v = (to * smooth(p, 0.1, 0.95)).toFixed(1);
    if (v !== shown) kwh.textContent = shown = v;
  });
}

/** the network map lies back on the table, turns to north and links up home by home */
function map(engine: ScrollEngine) {
  const slot = $('.net-slot');
  const m = $('.map3d');
  if (!slot || !m) return;
  engine.add(slot, (f) => {
    const p = engine.reduced ? 1 : progress.enter(f.top, f.vh, 0.05);
    const lay = 1 - smooth(p, 0, 0.62);
    setVar(m, '--tilt', lay * 58, 'deg', 2);
    setVar(m, '--spin', lay * -24, 'deg', 2);
    setVar(m, '--ms', 0.82 + (1 - lay) * 0.18, '', 4);
    setVar(m, '--my', lay * f.vh * 0.18, 'px', 1);
    setVar(m, '--nodes', smooth(p, 0.35, 0.6), '', 3);
    setVar(m, '--draw', smooth(p, 0.5, 0.95), '', 3);
    setVar(m, '--rings', smooth(p, 0.65, 1), '', 3);
  });
}
