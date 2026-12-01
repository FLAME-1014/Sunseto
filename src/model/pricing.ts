/** Pure pricing logic: which plan a household gets and how far into the night it carries them. */
import type { Plan } from '../config/types';

export interface PricingConfig {
  plans: readonly Plan[];
  night: Record<number, { until: string; depth: number }>;
  defaultHousehold: number;
  perMonth: string;
  carriesLabel: string;
}

export const HOUSEHOLD_MIN = 1;
export const HOUSEHOLD_MAX = 6;

export function clampHousehold(n: number) {
  if (!Number.isFinite(n)) return HOUSEHOLD_MIN;
  return Math.min(HOUSEHOLD_MAX, Math.max(HOUSEHOLD_MIN, Math.round(n)));
}

/** the plan sized for `people`; households above the largest plan get the largest plan */
export function planFor(people: number, plans: readonly Plan[]): Plan {
  const n = clampHousehold(people);
  return plans.find((p) => p.sizes.includes(n)) ?? plans[plans.length - 1];
}

export function nightFor(people: number, cfg: Pick<PricingConfig, 'night'>) {
  return cfg.night[clampHousehold(people)] ?? { until: '', depth: 0.5 };
}

export const formatYen = (v: number) => `¥${Math.round(v).toLocaleString('en-US')}`;

export const peopleLabel = (n: number) => `${clampHousehold(n) === HOUSEHOLD_MAX ? `${HOUSEHOLD_MAX}+` : clampHousehold(n)} people`;

/** one line summarising the quote for a household, e.g. "Naka plan · ¥13,800 a month · Carries your evening to 12:10 am" */
export function estimateLine(people: number, cfg: PricingConfig) {
  const plan = planFor(people, cfg.plans);
  const night = nightFor(people, cfg);
  const parts = [`${plan.name} plan`, `${formatYen(plan.price)} ${cfg.perMonth}`];
  if (night.until) parts.push(`${cfg.carriesLabel} ${night.until}`);
  return parts.join(' · ');
}
