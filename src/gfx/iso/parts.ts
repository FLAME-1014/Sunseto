/** Pieces of the step 2 line drawing: inked solids, hatched tile roofs and hatched shadows. */
import * as THREE from 'three';

export const INK = '#f1e7da';
export const FILL = '#221a2c';
export const ORANGE = '#ec7a2c';

export interface Inks {
  line: THREE.LineBasicMaterial;
  faint: THREE.LineBasicMaterial;
  fill: THREE.MeshBasicMaterial;
  shadow: THREE.MeshBasicMaterial;
}

export function createInks(): Inks {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  g.strokeStyle = 'rgba(241,231,218,0.42)';
  g.lineWidth = 2;
  for (let k = -32; k <= 64; k += 8) {
    g.beginPath();
    g.moveTo(k, 0);
    g.lineTo(k - 32, 32);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.9, 0.9);
  return {
    line: new THREE.LineBasicMaterial({ color: INK, transparent: true }),
    faint: new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.45 }),
    fill: new THREE.MeshBasicMaterial({ color: FILL, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
    shadow: new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  };
}

/** a filled solid with its outline inked on top */
export function solid(geo: THREE.BufferGeometry, fill: THREE.Material, line: THREE.LineBasicMaterial, threshold = 20) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, fill), new THREE.LineSegments(new THREE.EdgesGeometry(geo, threshold), line));
  return g;
}

export function box(w: number, h: number, d: number, x: number, y: number, z: number) {
  return new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
}

export interface Hip {
  hw: number;
  hd: number;
  rh: number;
  y: number;
  rise: number;
}

/** a hipped roof as four flat slopes */
export function hipGeo({ hw, hd, rh, y, rise }: Hip) {
  const t = y + rise;
  const E = [[-hw, y, -hd], [hw, y, -hd], [hw, y, hd], [-hw, y, hd]];
  const R = [[-rh, t, 0], [rh, t, 0]];
  const tris = [E[3], E[2], R[1], E[3], R[1], R[0], E[1], E[0], R[0], E[1], R[0], R[1], E[0], E[3], R[0], E[2], E[1], R[1]];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3));
  return g;
}

/** tile courses running down each slope, the way an engraver would hatch a kawara roof */
export function hipHatch({ hw, hd, rh, y, rise }: Hip, step = 0.32) {
  const p: number[] = [];
  const zTop = (x: number) => (Math.abs(x) <= rh ? 0 : (hd * (Math.abs(x) - rh)) / (hw - rh));
  for (let x = -hw + step / 2; x < hw; x += step) {
    const z = zTop(x);
    const yy = y + rise * (1 - z / hd);
    p.push(x, y, hd, x, yy, z, x, y, -hd, x, yy, -z);
  }
  for (let z = -hd + step / 2; z < hd; z += step) {
    const x = rh + ((hw - rh) * Math.abs(z)) / hd;
    const yy = y + (rise * (hw - x)) / (hw - rh);
    p.push(hw, y, z, x, yy, z, -hw, y, z, -x, yy, z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return g;
}

/** a point on the front slope: x along the eave, f from the eave (0) to the ridge (1) */
export function onFront({ hd, y, rise }: Hip, x: number, f: number, lift = 0.04) {
  const n = new THREE.Vector3(0, hd, rise).normalize();
  return new THREE.Vector3(x, y + rise * f, hd * (1 - f)).addScaledVector(n, lift);
}

/** a hatched shadow cast to the right of a footprint */
export function shadowOf(inks: Inks, w: number, d: number, h: number, x = 0, z = 0) {
  const off = [h * 0.62, -h * 0.22];
  const pts: [number, number][] = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const px = x + (sx * w) / 2;
    const pz = z + (sz * d) / 2;
    pts.push([px, pz], [px + off[0], pz + off[1]]);
  }
  const hull = convexHull(pts);
  const shape = new THREE.Shape(hull.map(([a, b]) => new THREE.Vector2(a, -b)));
  const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), inks.shadow);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.02;
  m.renderOrder = 1;
  return m;
}

function convexHull(points: [number, number][]) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: [number, number][]) => {
    const out: [number, number][] = [];
    for (const q of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop();
      out.push(q);
    }
    out.pop();
    return out;
  };
  return [...half(p), ...half([...p].reverse())];
}

/** a flat ribbon along a path on the ground, revealed from its start with drawRange */
export function ribbon(path: [number, number][], width: number, mat: THREE.Material, y = 0.05) {
  // short pieces, so the cable grows smoothly
  const points: [number, number][] = [path[0]];
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, az] = path[i];
    const [bx, bz] = path[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.4));
    for (let k = 1; k <= n; k++) points.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  const pos: number[] = [];
  const lengths: number[] = [0];
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    const nx = (-(bz - az) / len) * (width / 2);
    const nz = ((bx - ax) / len) * (width / 2);
    // extend each piece by half a width so the corners close
    const ex = ((bx - ax) / len) * (width / 2);
    const ez = ((bz - az) / len) * (width / 2);
    const a = [ax - ex, az - ez];
    const b = [bx + ex, bz + ez];
    pos.push(a[0] + nx, y, a[1] + nz, a[0] - nx, y, a[1] - nz, b[0] + nx, y, b[1] + nz);
    pos.push(b[0] + nx, y, b[1] + nz, a[0] - nx, y, a[1] - nz, b[0] - nx, y, b[1] - nz);
    lengths.push(lengths[i] + len);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const mesh = new THREE.Mesh(g, mat);
  mesh.renderOrder = 2;
  const total = lengths[lengths.length - 1];
  /** show the first `t` (0..1) of the ribbon, whole pieces at a time plus a growing tip */
  const reveal = (t: number) => {
    const L = t * total;
    let i = 0;
    while (i < lengths.length - 1 && lengths[i + 1] <= L) i++;
    mesh.visible = t > 0;
    g.setDrawRange(0, Math.min(points.length - 1, i + (L > lengths[i] ? 1 : 0)) * 6);
  };
  return { mesh, reveal };
}
