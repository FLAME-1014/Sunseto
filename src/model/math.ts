/** Small pure helpers shared by the scroll effects and the drawings. */

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0 before a, 1 after b, eased in between */
export function smooth(t: number, a = 0, b = 1) {
  const x = clamp((t - a) / (b - a || 1));
  return x * x * (3 - 2 * x);
}

/** linear 0..1 position of t between a and b */
export const range = (t: number, a: number, b: number) => clamp((t - a) / (b - a || 1));

export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

/**
 * Scroll progress of a box against the viewport. `top` is the box's top relative to the
 * viewport (negative once scrolled past), `vh` the viewport height.
 */
export const progress = {
  /** 0 when the top edge reaches the bottom of the screen, 1 when it reaches `to` of the screen height */
  enter: (top: number, vh: number, to = 0.4) => clamp((vh - top) / (vh * (1 - to))),
  /** 0 when the box starts to enter, 1 when it has fully left through the top */
  through: (top: number, height: number, vh: number) => clamp((vh - top) / (vh + height)),
  /** for a tall box holding a sticky child: 0 when its top hits the top of the screen, 1 when its bottom reaches the bottom */
  pinned: (top: number, height: number, vh: number) => clamp(-top / Math.max(1, height - vh)),
};

/** deterministic pseudo-random numbers in [0,1) */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
