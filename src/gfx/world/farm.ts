/** The Shiga farmhouse: two storeys, windows that light one by one, mirrored in the paddy. */
import * as THREE from 'three';
import { addRoof, roofOf } from './house';
import type { Materials } from './materials';

const LIT = new THREE.Color(3.1, 1.85, 0.8);
const DARK = new THREE.Color(0.05, 0.045, 0.05);

export function buildFarm(M: Materials) {
  const g = new THREE.Group();
  const w = 10;
  const d = 7.5;
  const f0 = 0.5;
  const sh = 2.7;
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };
  add(new THREE.BoxGeometry(w + 0.4, f0, d + 0.4), M.stone, 0, f0 / 2, 0);
  add(new THREE.BoxGeometry(w, sh, d), M.darkWood, 0, f0 + sh / 2, 0);
  add(new THREE.BoxGeometry(w - 0.6, sh, d - 0.6), M.plaster, 0, f0 + sh * 1.5, 0);
  addRoof(g, { ...roofOf(w, d, f0 + sh, 0.9, 0.85, 0.9) }, M);
  addRoof(g, roofOf(w - 0.6, d - 0.6, f0 + sh * 2 + 0.1, 2.5, 1.2, 0.35), M);
  for (const x of [-w / 2 + 0.3, -1.6, 1.6, w / 2 - 0.3]) add(new THREE.BoxGeometry(0.18, sh, 0.12), M.darkWood, x * 0.94, f0 + sh * 1.5, (d - 0.6) / 2 + 0.03);

  // windows: [x, y, z, width, height, facing]
  const win: [number, number, number, number, number, number][] = [];
  const fz = d / 2 + 0.03;
  for (const x of [-3.6, -1.2, 1.2, 3.6]) win.push([x, f0 + 1.3, fz, 1.6, 1.5, 0]);
  for (const x of [-3.3, -1.1, 1.1, 3.3]) win.push([x, f0 + sh + 1.35, (d - 0.6) / 2 + 0.03, 1.2, 1.05, 0]);
  for (const z of [-1.6, 1.6]) win.push([w / 2 + 0.03, f0 + 1.3, z, 1.4, 1.3, 1]);
  for (const z of [-1.4, 1.4]) win.push([(w - 0.6) / 2 + 0.03, f0 + sh + 1.35, z, 1.0, 0.95, 1]);
  const windows = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), M.window, win.length);
  const m4 = new THREE.Matrix4();
  win.forEach(([x, y, z, ww, hh, side], i) => {
    m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, side ? Math.PI / 2 : 0, 0)), new THREE.Vector3(ww, hh, 1));
    windows.setMatrixAt(i, m4);
    windows.setColorAt(i, DARK);
  });
  g.add(windows);

  // the order the rooms light up as dusk turns to night
  const order = [5, 0, 9, 2, 6, 1, 3, 10, 7, 4, 8, 11];
  const tmp = new THREE.Color();
  const setLit = (amount: number, flicker = 0) => {
    order.forEach((idx, k) => {
      const on = Math.min(1, Math.max(0, amount * order.length - k));
      tmp.copy(DARK).lerp(LIT, on * (1 - flicker * ((idx * 7) % 3) * 0.08));
      windows.setColorAt(idx, tmp);
    });
    windows.instanceColor!.needsUpdate = true;
  };
  return { group: g, windows, setLit };
}

/** the paddy in front of the farmhouse, with the house mirrored underneath it */
export function paddy(M: Materials, house: THREE.Group, windows: THREE.InstancedMesh, at: THREE.Vector3) {
  const g = new THREE.Group();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), M.water);
  water.rotation.x = -Math.PI / 2;
  water.position.set(at.x, -0.04, at.z + 35);
  water.receiveShadow = true;
  const deep = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), M.deep);
  deep.rotation.x = -Math.PI / 2;
  deep.position.set(at.x, -9, at.z + 35);
  const mirror = house.clone();
  mirror.scale.y = -1;
  mirror.position.set(at.x, -0.08, at.z);
  mirror.traverse((o) => {
    o.castShadow = false;
    // the reflection shares the window colours, so it lights up with the house
    if (o instanceof THREE.InstancedMesh) o.instanceColor = windows.instanceColor;
  });
  for (const z of [16, 27]) {
    const dike = new THREE.Mesh(new THREE.BoxGeometry(90, 0.25, 0.9), M.ground);
    dike.position.set(at.x, 0.05, at.z + z);
    g.add(dike);
  }
  g.add(water, deep, mirror);
  return g;
}

/** a wooden utility pole with a crossarm and sagging wires */
export function pole(M: Materials, h = 9, wires: THREE.Vector3[] = []) {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, h, 8), M.darkWood);
  p.position.y = h / 2;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.12), M.darkWood);
  arm.position.y = h - 0.6;
  g.add(p, arm);
  for (const to of wires)
    for (const dx of [-0.9, 0, 0.9]) {
      const a = new THREE.Vector3(dx, h - 0.5, 0);
      const pts = Array.from({ length: 16 }, (_, i) => {
        const t = i / 15;
        return a.clone().lerp(to, t).add(new THREE.Vector3(0, -Math.sin(t * Math.PI) * 0.9, 0));
      });
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), M.wire));
    }
  return g;
}
