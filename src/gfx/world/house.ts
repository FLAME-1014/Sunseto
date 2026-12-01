/** The Sunseto home: a one-storey machiya with kawara roof, sixteen panels, battery and lanterns. */
import * as THREE from 'three';
import type { Materials } from './materials';
import { hippedRoof, onFrontSlope, ridges, type RoofSpec } from './roof';

export const HOUSE = { w: 14, d: 8, wallH: 3, floorY: 0.6 } as const;

function box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

function plane(w: number, h: number, mat: THREE.Material, x: number, y: number, z: number, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  m.receiveShadow = true;
  return m;
}

export function roofOf(w: number, d: number, eaveY: number, rise: number, over = 1.2, ridgeK = 0.3): RoofSpec {
  return { halfW: w / 2 + over, halfD: d / 2 + over * 1.05, ridgeHalf: Math.max(0.6, w / 2 - d / 2 + (d / 2) * ridgeK), eaveY, rise };
}

/** roof, soffit, ridges; shared by every house in the world */
export function addRoof(g: THREE.Group, spec: RoofSpec, M: Materials) {
  for (const geo of hippedRoof(spec)) {
    const m = new THREE.Mesh(geo, M.tile);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  for (const geo of ridges(spec)) {
    const m = new THREE.Mesh(geo, M.ridge);
    m.castShadow = true;
    g.add(m);
  }
  const soffit = plane(spec.halfW * 2, spec.halfD * 2, M.darkWood, 0, spec.eaveY - 0.03, 0);
  soffit.rotation.x = Math.PI / 2;
  g.add(soffit);
}

export function buildHome(M: Materials) {
  const { w, d, wallH, floorY } = HOUSE;
  const g = new THREE.Group();
  const front = d / 2 + 0.02;
  g.add(box(w + 0.6, floorY, d + 0.6, M.stone, 0, floorY / 2, 0));
  g.add(box(w, wallH, d, M.plaster, 0, floorY + wallH / 2, 0));
  g.add(box(w - 0.2, 0.12, 1.15, M.deck, 0, floorY - 0.02, d / 2 + 0.62));

  // seven bays between eight posts
  const bay = w / 7;
  const panelH = wallH - 0.55;
  const cy = floorY + 0.25 + panelH / 2;
  for (let i = 0; i < 7; i++) {
    const x = -w / 2 + bay * (i + 0.5);
    if (i === 2) {
      const ring = new THREE.Mesh(new THREE.CircleGeometry(0.72, 40), M.shoji);
      ring.position.set(x, cy + 0.15, front + 0.01);
      g.add(ring, box(bay - 0.2, 0.7, 0.04, M.darkWood, x, floorY + 0.35, front));
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.06, 8, 40), M.darkWood);
      frame.position.copy(ring.position);
      g.add(frame);
    } else if (i === 3) {
      g.add(plane(bay - 0.24, panelH, M.koshi, x, cy, front));
      const noren = plane(bay - 0.3, 0.9, M.noren, x, floorY + wallH - 0.62, front + 0.12);
      g.add(noren);
    } else if (i === 4) {
      g.add(plane(bay - 0.24, panelH * 0.58, M.koshi, x, cy + panelH * 0.2, front));
      g.add(box(bay - 0.2, panelH * 0.4, 0.04, M.darkWood, x, floorY + 0.25 + panelH * 0.2, front));
    } else {
      g.add(plane(bay - 0.24, panelH, M.shoji, x, cy, front));
    }
  }
  for (let i = 0; i <= 7; i++) g.add(box(0.2, wallH, 0.24, M.darkWood, -w / 2 + bay * i, floorY + wallH / 2, d / 2 + 0.05));
  for (const z of [-d / 2 + 0.1, 0]) for (const sx of [-1, 1]) g.add(box(0.24, wallH, 0.2, M.darkWood, sx * (w / 2 + 0.03), floorY + wallH / 2, z));
  g.add(box(w + 0.3, 0.24, 0.3, M.darkWood, 0, floorY + wallH - 0.12, d / 2 + 0.06));
  g.add(box(w + 0.3, 0.16, 0.3, M.darkWood, 0, floorY + 0.12, d / 2 + 0.06));
  // side shoji on the east wall, where the battery hangs
  g.add(plane(2.2, panelH, M.shoji, w / 2 + 0.02, cy, -1.6, Math.PI / 2));

  const roof = roofOf(w, d, floorY + wallH + 0.15, 3.1);
  addRoof(g, roof, M);

  // sixteen panels, two rows of eight, laid into the front slope
  const panels = new THREE.Group();
  const pw = 1.0;
  const pl = 1.55;
  const geo = new THREE.BoxGeometry(pw, 0.05, pl);
  const mats = [M.alu, M.alu, M.panel, M.alu, M.alu, M.alu];
  for (let row = 0; row < 2; row++)
    for (let col = 0; col < 8; col++) {
      const v = 0.2 + row * 0.27;
      const { pos, angle } = onFrontSlope(roof, 1.2 + (col - 3.5) * (pw + 0.04), v);
      const p = new THREE.Mesh(geo, mats);
      p.position.copy(pos);
      p.rotation.x = angle;
      p.castShadow = true;
      panels.add(p);
    }
  g.add(panels);

  // home battery on the east wall, standing on the plinth
  const bat = new THREE.Group();
  bat.add(box(0.32, 1.2, 0.82, M.battery, 0, 0.6, 0));
  bat.add(box(0.02, 0.36, 0.5, M.alu, 0.17, 0.32, 0.08, false));
  bat.add(box(0.02, 0.5, 0.025, M.led, 0.17, 0.82, -0.3, false));
  bat.position.set(w / 2 + 0.17, floorY, 1.7);
  g.add(bat);

  // paper lanterns either side of the entrance
  const lanternLights: THREE.PointLight[] = [];
  for (const x of [-1.25, 1.25]) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 14), M.lantern);
    l.scale.y = 1.35;
    l.position.set(x, floorY + wallH - 0.7, d / 2 + 0.75);
    g.add(l, box(0.3, 0.06, 0.3, M.lanternCap, x, l.position.y + 0.37, l.position.z, false), box(0.3, 0.06, 0.3, M.lanternCap, x, l.position.y - 0.37, l.position.z, false));
    const pl = new THREE.PointLight('#ff9a5a', 2, 9, 2);
    pl.position.copy(l.position).add(new THREE.Vector3(0, 0, 0.3));
    lanternLights.push(pl);
    g.add(pl);
  }
  return { group: g, roof, panels, battery: bat, lanternLights };
}

/** a stone tōrō for the garden */
export function toro(M: Materials) {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, y: number, mat: THREE.Material = M.stone) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y;
    m.castShadow = true;
    g.add(m);
    return m;
  };
  add(new THREE.CylinderGeometry(0.42, 0.5, 0.25, 8), 0.12);
  add(new THREE.CylinderGeometry(0.13, 0.15, 1.0, 8), 0.75);
  add(new THREE.BoxGeometry(0.75, 0.14, 0.75), 1.3);
  add(new THREE.BoxGeometry(0.46, 0.42, 0.46), 1.58, M.toroLight);
  add(new THREE.ConeGeometry(0.66, 0.4, 4), 2.0).rotation.y = Math.PI / 4;
  add(new THREE.SphereGeometry(0.11, 8, 6), 2.26);
  return g;
}
