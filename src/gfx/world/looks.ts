/**
 * Light and camera for each view of the one house world. Cameras move between `from` and `to`
 * as the slot scrolls through the screen; narrow screens get their own framing.
 */
import type { SkyPreset } from './sky';

export type SkyName = 'golden' | 'dusk' | 'afternoon' | 'blue' | 'storm';

export const SKIES: Record<SkyName, SkyPreset> = {
  golden: { zenith: '#77689a', mid: '#dba4a0', horizon: '#ffd7ae', ground: '#3a2830', sun: '#ffd2a2', glow: 1.1, clouds: 0.75, cloudLight: 1, stars: 0, sunSize: 0.0018 },
  dusk: { zenith: '#3b3670', mid: '#9c6c96', horizon: '#ee9c88', ground: '#2a1c28', sun: '#ffa486', glow: 0.75, clouds: 0.55, cloudLight: 0.8, stars: 0, sunSize: 0 },
  afternoon: { zenith: '#7489bd', mid: '#d4bcc0', horizon: '#ffe0bd', ground: '#4a3a34', sun: '#fff0d2', glow: 0.8, clouds: 0.45, cloudLight: 0.6, stars: 0, sunSize: 0.0012 },
  blue: { zenith: '#050a20', mid: '#141e50', horizon: '#3c3c78', ground: '#0a0c18', sun: '#6a5aa0', glow: 0.3, clouds: 0.2, cloudLight: 0.2, stars: 0.7, sunSize: 0 },
  storm: { zenith: '#03050c', mid: '#080d22', horizon: '#141a34', ground: '#05060c', sun: '#405080', glow: 0.04, clouds: 0.9, cloudLight: 0, stars: 0, sunSize: 0 },
};

export type V3 = [number, number, number];

export interface Framing {
  from: V3;
  to: V3;
  look: V3;
  lookTo?: V3;
  fov: number;
}

export interface Look {
  sky: SkyName;
  /** sun azimuth from the front of the house (degrees, towards +x) and elevation */
  sunAz: number;
  sunEl: number;
  sun: [string, number];
  hemi: [string, string, number];
  fog: [string, number];
  exposure: number;
  /** glow of paper screens, paper lanterns and the stone lantern */
  shoji: number;
  lanterns: number;
  /** share of the farmhouse windows lit, or 'scroll' to light them as the view scrolls */
  windows: number | 'scroll';
  rain?: boolean;
  /** world offset of the framing (the farmhouse stands apart) */
  at?: V3;
  cam: Framing;
  narrow?: Framing;
}

export const FARM: V3 = [200, 0, 0];

export const LOOKS: Record<string, Look> = {
  hero: {
    sky: 'golden', sunAz: 196, sunEl: 7, sun: ['#ffc49a', 2.4], hemi: ['#f3c4bc', '#3a2630', 1.25], fog: ['#e7b4a4', 0.0065], exposure: 1.0,
    shoji: 1.3, lanterns: 2.4, windows: 1,
    cam: { from: [-0.6, 2.0, 17.8], to: [-0.6, 3.6, 14.2], look: [-0.4, 3.9, 0], lookTo: [-0.4, 4.6, 0], fov: 37 },
    narrow: { from: [3.6, 2.4, 15.5], to: [3.6, 3.6, 13.5], look: [3.4, 4.6, 0], fov: 58 },
  },
  'home-dusk': {
    sky: 'dusk', sunAz: 210, sunEl: -1, sun: ['#ff9a7c', 0.7], hemi: ['#9a86b8', '#2a1c26', 1.0], fog: ['#a88aa6', 0.01], exposure: 1.05,
    shoji: 1.9, lanterns: 2.6, windows: 1,
    cam: { from: [-3.2, 2.0, 11.5], to: [-3.8, 2.7, 9.6], look: [-5.4, 3.7, 1.5], fov: 44 },
  },
  'battery-wall': {
    sky: 'dusk', sunAz: 150, sunEl: 2, sun: ['#ffae8c', 0.9], hemi: ['#a896c0', '#2a1c26', 1.1], fog: ['#a88aa6', 0.01], exposure: 1.1,
    shoji: 1.6, lanterns: 1.8, windows: 1,
    cam: { from: [10.4, 1.45, 3.9], to: [9.7, 1.6, 3.1], look: [7.1, 1.25, 1.5], fov: 40 },
  },
  aerial: {
    sky: 'dusk', sunAz: 160, sunEl: 3, sun: ['#ffb090', 1.1], hemi: ['#a08ac0', '#2a1c26', 1.0], fog: ['#9a7ea6', 0.0085], exposure: 1.05,
    shoji: 1.6, lanterns: 1.8, windows: 1,
    cam: { from: [10, 15.5, 17], to: [8.2, 13.5, 15], look: [0.6, 4, -3], lookTo: [0.6, 4.4, -4], fov: 40 },
  },
  'battery-alley': {
    sky: 'afternoon', sunAz: 118, sunEl: 15, sun: ['#ffd2a2', 2.8], hemi: ['#cbb8c8', '#4a3a30', 0.9], fog: ['#e6c6b6', 0.006], exposure: 1.0,
    shoji: 0.35, lanterns: 0, windows: 0,
    cam: { from: [8.7, 1.35, 7.8], to: [8.5, 1.5, 6.6], look: [7.0, 1.05, 1.0], fov: 44 },
  },
  'farm-dusk': {
    sky: 'blue', sunAz: 200, sunEl: -6, sun: ['#7a6ab8', 0.25], hemi: ['#4a5a9a', '#0a0a14', 0.7], fog: ['#1e2650', 0.009], exposure: 1.1,
    shoji: 1, lanterns: 1, windows: 'scroll', at: FARM,
    cam: { from: [1.5, 1.9, 25], to: [1.0, 2.6, 21], look: [0, 4.4, 0], fov: 40 },
  },
  storm: {
    sky: 'storm', sunAz: 160, sunEl: 20, sun: ['#46578f', 0.25], hemi: ['#2a3a6a', '#05050a', 0.45], fog: ['#0a0f24', 0.02], exposure: 1.2,
    shoji: 1, lanterns: 1, windows: 1, rain: true, at: FARM,
    cam: { from: [13.5, 2.1, 15.5], to: [12, 2.8, 13.6], look: [0, 3.6, 0], fov: 42 },
  },
};

/** unit vector towards the sun */
export function sunDir(az: number, el: number): V3 {
  const a = (az * Math.PI) / 180;
  const e = (el * Math.PI) / 180;
  return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
}

/** camera position and target for a framing at progress p (0..1) */
export function frame(f: Framing, p: number, at: V3 = [0, 0, 0]) {
  const mix = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * p + at[0], a[1] + (b[1] - a[1]) * p + at[1], a[2] + (b[2] - a[2]) * p + at[2]];
  return { pos: mix(f.from, f.to), target: mix(f.look, f.lookTo ?? f.look), fov: f.fov };
}
