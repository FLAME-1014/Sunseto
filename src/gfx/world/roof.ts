/** Hipped kawara roof with real corrugated tile courses and a gently sagging profile. */
import * as THREE from 'three';

export interface RoofSpec {
  /** half extents at the eave, overhang included */
  halfW: number;
  halfD: number;
  /** half length of the ridge along x */
  ridgeHalf: number;
  eaveY: number;
  rise: number;
  pitch?: number;
  amp?: number;
}

/** height along the slope: steeper near the ridge, softer at the eave */
export const profile = (v: number) => 0.62 * v + 0.38 * v * v;

const bump = (s: number, pitch: number) => Math.abs(Math.sin((Math.PI * s) / pitch));

/** a slope surface sampled on a grid; `at(u, v)` gives the plain point and the coordinate tiles run across */
function slope(at: (u: number, v: number) => [number, number, number, number], nu: number, nv: number, spec: Required<RoofSpec>, flip: boolean) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) {
    const v = j / nv;
    for (let i = 0; i <= nu; i++) {
      const [x, y, z, across] = at(i / nu, v);
      pos.push(x, y + spec.amp * bump(across, spec.pitch), z);
      uv.push(across / spec.pitch, (v * Math.hypot(spec.rise, spec.halfD)) / 0.32);
    }
  }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      if (flip) idx.push(a, c, b, b, c, d);
      else idx.push(a, b, c, b, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function hippedRoof(s: RoofSpec) {
  const spec: Required<RoofSpec> = { pitch: 0.3, amp: 0.055, ...s };
  const { halfW, halfD, ridgeHalf, eaveY, rise } = spec;
  const nu = Math.ceil(((halfW * 2) / spec.pitch) * 5);
  const nd = Math.ceil(((halfD * 2) / spec.pitch) * 5);
  const nv = 26;
  const hx = (v: number) => halfW + (ridgeHalf - halfW) * v;
  const parts = [
    // front (+z) and back (-z)
    slope((u, v) => { const x = (u * 2 - 1) * hx(v); return [x, eaveY + rise * profile(v), halfD * (1 - v), x]; }, nu, nv, spec, false),
    slope((u, v) => { const x = (u * 2 - 1) * hx(v); return [x, eaveY + rise * profile(v), -halfD * (1 - v), x]; }, nu, nv, spec, true),
    // hips (+x, -x)
    slope((u, v) => { const z = (u * 2 - 1) * halfD * (1 - v); return [hx(v), eaveY + rise * profile(v), z, z]; }, nd, nv, spec, true),
    slope((u, v) => { const z = (u * 2 - 1) * halfD * (1 - v); return [-hx(v), eaveY + rise * profile(v), z, z]; }, nd, nv, spec, false),
  ];
  return parts;
}

/** ridge and the four hip ridges, as dark rounded caps */
export function ridges(s: RoofSpec) {
  const { halfW, halfD, ridgeHalf, eaveY, rise } = s;
  const top = eaveY + rise;
  const out: THREE.BufferGeometry[] = [];
  const main = new THREE.BoxGeometry(ridgeHalf * 2 + 0.5, 0.42, 0.46);
  main.translate(0, top + 0.12, 0);
  out.push(main);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 12; k++) {
        const v = k / 12;
        pts.push(new THREE.Vector3(sx * (halfW + (ridgeHalf - halfW) * v), eaveY + rise * profile(v) + 0.1, sz * halfD * (1 - v)));
      }
      out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.13, 6, false));
    }
  for (const sx of [-1, 1]) {
    const oni = new THREE.BoxGeometry(0.5, 0.75, 0.58);
    oni.translate(sx * (ridgeHalf + 0.25), top + 0.28, 0);
    out.push(oni);
  }
  return out;
}

/** position and tilt of a point on the front slope, for laying panels onto the tiles */
export function onFrontSlope(s: RoofSpec, x: number, v: number, lift = 0.16) {
  const y = s.eaveY + s.rise * profile(v);
  const z = s.halfD * (1 - v);
  const dy = s.rise * (0.62 + 0.76 * v);
  const angle = Math.atan2(dy, s.halfD);
  const n = new THREE.Vector3(0, Math.cos(angle), Math.sin(angle));
  return { pos: new THREE.Vector3(x, y, z).addScaledVector(n, lift), angle };
}
