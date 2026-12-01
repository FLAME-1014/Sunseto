/** Pricing card: household slider and plan buttons drive the plan, the price and the night sky. */
import { site } from '../config/site';
import { clampHousehold, nightFor, peopleLabel, planFor } from '../model/pricing';
import { easeOut } from '../model/math';

const P = site.pricing;

/** read by the sunset drawing in the card: 0 dusk … 1 deep night */
export const sky = { depth: nightFor(P.defaultHousehold, P).depth };

export function initPricing(reduced: boolean) {
  const range = document.querySelector<HTMLInputElement>('#pr-people');
  const card = document.querySelector<HTMLElement>('.pr-card');
  if (!range || !card) return;
  const out = document.querySelector<HTMLOutputElement>('#pr-people-out')!;
  const tiers = [...document.querySelectorAll<HTMLButtonElement>('.pr-tiers button')];
  const q = <T extends HTMLElement>(s: string) => card.querySelector<T>(s)!;
  const kanji = q('.pr-kanji');
  const until = q('[data-until]');
  const name = q('[data-name]');
  const forWho = q('[data-for]');
  const price = q('[data-price]');
  const panels = q('[data-panels]');
  const battery = q('[data-battery]');

  let shown = Number(price.textContent?.replace(/\D/g, '')) || 0;
  let raf = 0;
  const tweenPrice = (to: number) => {
    cancelAnimationFrame(raf);
    const from = shown;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = reduced ? 1 : easeOut((now - t0) / 520);
      shown = Math.round(from + (to - from) * k);
      price.textContent = shown.toLocaleString('en-US');
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  let skyRaf = 0;
  const tweenSky = (to: number) => {
    cancelAnimationFrame(skyRaf);
    const from = sky.depth;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = reduced ? 1 : easeOut((now - t0) / 900);
      sky.depth = from + (to - from) * k;
      card.style.setProperty('--depth', sky.depth.toFixed(3));
      if (k < 1) skyRaf = requestAnimationFrame(step);
    };
    skyRaf = requestAnimationFrame(step);
  };

  const apply = (people: number) => {
    const n = clampHousehold(people);
    const plan = planFor(n, P.plans);
    const night = nightFor(n, P);
    range.value = String(n);
    range.style.setProperty('--f', `${((n - 1) / 5) * 100}%`);
    const label = peopleLabel(n);
    range.setAttribute('aria-valuetext', label);
    out.textContent = label;
    for (const b of tiers) b.setAttribute('aria-pressed', String(b.dataset.plan === plan.id));
    kanji.textContent = plan.kanji;
    until.textContent = night.until;
    name.textContent = plan.name;
    forWho.textContent = plan.people;
    panels.textContent = plan.panels;
    battery.textContent = plan.battery;
    tweenPrice(plan.price);
    tweenSky(night.depth);
    document.dispatchEvent(new Event('sunseto:redraw'));
  };

  range.addEventListener('input', () => apply(Number(range.value)));
  for (const b of tiers) b.addEventListener('click', () => apply(Number(b.dataset.p)));
  apply(Number(range.value));
}
