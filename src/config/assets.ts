import type { AssetSlotName } from './types';

export type AssetKind = 'webgl' | 'svg' | 'canvas' | 'css';

export interface AssetSlot {
  /** how the slot is drawn today */
  kind: AssetKind;
  /** what the slot shows, also used as alt text where the slot is meaningful */
  alt: string;
  /**
   * Optional replacement mesh (glTF / GLB under /public/models). When set, the WebGL view loads it
   * and swaps it in for the procedural mesh of the same class, keeping the camera and scroll timing.
   * Leave undefined to keep the procedural model.
   */
  model?: string;
}

/**
 * Stable asset slots. Section markup refers to these names only (data-slot="…"),
 * so a slot can switch from procedural drawing to a modelled file without touching the page.
 */
export const assetSlots: Record<AssetSlotName, AssetSlot> = {
  'sunseto-hero-home': {
    kind: 'webgl',
    alt: 'A tiled Japanese house at sunset with solar panels on the roof, paper lanterns lit and cherry trees in bloom',
  },
  'sunseto-roof-panels': {
    kind: 'webgl',
    alt: 'Sixteen solar panels laid into the kawara tiles of a Kyoto roof, a pagoda on the skyline',
  },
  'sunseto-battery': {
    kind: 'webgl',
    alt: 'A Sunseto home battery mounted on a plaster wall beside the house',
  },
  'sunseto-energy-chart': {
    kind: 'svg',
    alt: 'This week’s energy: solar output rising through Wednesday to 11.9 kWh, with the forecast, home use and battery level',
  },
  'sunseto-network': {
    kind: 'svg',
    alt: 'A map of Japan with Sunseto homes linked from Hokkaido to Kyushu',
  },
  'sunseto-story-card': {
    kind: 'svg',
    alt: '',
  },
  'sunseto-consultation': {
    kind: 'canvas',
    alt: 'A couple taking tea in a sunlit Japanese room',
  },
  'sunseto-phone': {
    kind: 'css',
    alt: 'The Sunseto app on a phone showing today’s solar output and the charge saved for tonight',
  },
  'sunseto-install-iso': {
    kind: 'webgl',
    alt: 'A line drawing of the house with its new panels and battery, joined by cable to the neighbouring homes',
  },
  'sunseto-etching': {
    kind: 'canvas',
    alt: '',
  },
  'sunseto-sunset-sea': {
    kind: 'webgl',
    alt: '',
  },
};
