import { describe, expect, it } from 'vitest';
import { site } from '../src/config/site';
import { clamp, progress, rng, smooth } from '../src/model/math';
import { clampHousehold, estimateLine, formatYen, nightFor, peopleLabel, planFor } from '../src/model/pricing';
import { nextState, validAddress, validateConsult, validEmail } from '../src/model/validate';

const P = site.pricing;

describe('scroll progress', () => {
  it('clamps and eases between the edges', () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(2)).toBe(1);
    expect(smooth(0.5)).toBe(0.5);
    expect(smooth(0.2, 0.4, 0.6)).toBe(0);
    expect(smooth(0.8, 0.4, 0.6)).toBe(1);
  });

  it('runs 0..1 as a box passes through the screen, rising steadily', () => {
    const vh = 800;
    const h = 400;
    expect(progress.through(vh, h, vh)).toBe(0);
    expect(progress.through(-h, h, vh)).toBe(1);
    const down = [800, 400, 0, -200].map((top) => progress.through(top, h, vh));
    for (let i = 1; i < down.length; i++) expect(down[i]).toBeGreaterThan(down[i - 1]);
    // scrolling back to the same place gives the same state, so effects reverse cleanly
    expect(progress.through(400, h, vh)).toBe(down[1]);
  });

  it('tracks a pinned card from its top to the end of its track', () => {
    expect(progress.pinned(0, 2400, 800)).toBeCloseTo(0);
    expect(progress.pinned(-800, 2400, 800)).toBe(0.5);
    expect(progress.pinned(-2000, 2400, 800)).toBe(1);
  });

  it('draws the same procedural scene on every load', () => {
    const a = rng(42);
    const b = rng(42);
    const seqA = Array.from({ length: 5 }, a);
    expect(Array.from({ length: 5 }, b)).toEqual(seqA);
    for (const v of seqA) expect(v >= 0 && v < 1).toBe(true);
  });
});

describe('pricing', () => {
  it('sizes the plan by household', () => {
    expect(planFor(1, P.plans).name).toBe('Ko');
    expect(planFor(3, P.plans).name).toBe('Naka');
    expect(planFor(6, P.plans).name).toBe('Ō');
    expect(planFor(99, P.plans).name).toBe('Ō');
  });

  it('keeps the household slider within 1 to 6+', () => {
    expect(clampHousehold(0)).toBe(1);
    expect(clampHousehold(7)).toBe(6);
    expect(clampHousehold(Number.NaN)).toBe(1);
    expect(peopleLabel(6)).toBe('6+ people');
    expect(peopleLabel(2)).toBe('2 people');
  });

  it('writes the quote line shown in the consultation', () => {
    expect(formatYen(13800)).toBe('¥13,800');
    expect(nightFor(3, P).until).toBe('12:10 am');
    expect(estimateLine(3, P)).toBe('Naka plan · ¥13,800 a month · Carries your evening to 12:10 am');
  });

  it('has a night for every household size and every size in a plan', () => {
    for (let n = 1; n <= 6; n++) {
      expect(P.night[n]?.until).toBeTruthy();
      expect(P.plans.some((p) => p.sizes.includes(n))).toBe(true);
    }
  });
});

describe('consultation form', () => {
  const messages = { address: 'address needed', email: 'email needed' };

  it('accepts an address or postcode and a real-looking email', () => {
    expect(validAddress('605-0862')).toBe(true);
    expect(validAddress('  a ')).toBe(false);
    expect(validEmail('haru@example.jp')).toBe(true);
    expect(validEmail('haru@example')).toBe(false);
    expect(validateConsult({ address: 'Kyoto', email: 'x@y.jp', household: 3 }, messages)).toEqual({});
    expect(validateConsult({ address: '', email: 'nope', household: 3 }, messages)).toEqual(messages);
  });

  it('moves idle → invalid → sending → success and back to idle', () => {
    expect(nextState('idle', 'submit', { email: 'x' })).toBe('invalid');
    expect(nextState('invalid', 'submit', {})).toBe('sending');
    expect(nextState('sending', 'submit', {})).toBe('sending');
    expect(nextState('sending', 'sent')).toBe('success');
    expect(nextState('idle', 'sent')).toBe('idle');
    expect(nextState('success', 'reset')).toBe('idle');
  });
});
