/** Shapes of the editable site content. Everything a copywriter may change lives in site.ts. */

export type SectionId = 'hero' | 'usp' | 'hiw' | 'why' | 'network' | 'letters' | 'cta' | 'pricing' | 'footer';

/** A link either jumps to a section on this page or opens the roof consultation. */
export type LinkTarget = { section: SectionId } | { consultation: true };

export interface NavItem {
  label: string;
  target: LinkTarget;
}

export interface Stat {
  label: string;
  value: string;
  unit?: string;
  note: string;
}

export interface UspRow {
  eyebrow: string;
  title: [string, string];
  /** stable asset slot shown beside the copy */
  media: AssetSlotName;
  ornaments: OrnamentName[];
  /** grid columns (1-3) of [copy, media, ornaments] on desktop */
  layout: [1 | 2 | 3, 1 | 2 | 3, 1 | 2 | 3];
}

export interface Step {
  eyebrow: string;
  title: string;
  subtitle: string;
  body: string;
  cta?: { label: string; target: LinkTarget };
}

export interface Letter {
  quote: string;
  name: string;
  place: string;
  fact: string;
  postcode: string;
  /** postmark: town, date, time as printed in the recording */
  postmark: [string, string, string];
  stamp: 'kyoto' | 'chiba' | 'onomichi';
  ink: string;
  tilt: number;
}

export interface Plan {
  id: 'ko' | 'naka' | 'o';
  kanji: string;
  name: string;
  people: string;
  /** household sizes this plan covers */
  sizes: number[];
  price: number;
  panels: string;
  battery: string;
}

export type OrnamentName = 'sakura' | 'crane' | 'lantern' | 'fan' | 'appicon';

export type AssetSlotName =
  | 'sunseto-hero-home'
  | 'sunseto-roof-panels'
  | 'sunseto-battery'
  | 'sunseto-energy-chart'
  | 'sunseto-network'
  | 'sunseto-story-card'
  | 'sunseto-consultation'
  | 'sunseto-phone'
  | 'sunseto-install-iso'
  | 'sunseto-etching'
  | 'sunseto-sunset-sea';
