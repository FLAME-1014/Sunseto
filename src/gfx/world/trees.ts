/** Sakura, cedars and clipped shrubs, grown from a seed so every load looks the same. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../model/math';

const UP = new THREE.Vector3(0, 1, 0);
const bark = new THREE.MeshStandardMaterial({ color: '#3a2620', roughness: 0.95 });
const PINKS = ['#f7c6c9', '#f1aeb4', '#fad6d2', '#eb9aa4', '#f5bdb8', '#fde3dc'].map((c) => new THREE.Color(c));

function segment(from: THREE.Vector3, to: THREE.Vector3, r0: number, r1: number) {
  const len = from.distanceTo(to);
  const g = new THREE.CylinderGeometry(r1, r0, len, 7, 1, false);
  g.translate(0, len / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, to.clone().sub(from).normalize());
  g.applyQuaternion(q);
  g.translate(from.x, from.y, from.z);
  return g;
}

/** a cherry tree in full bloom; `spread` widens the crown */
export function sakura(seed: number, scale = 1, spread = 1) {
  const r = rng(seed);
  const wood: THREE.BufferGeometry[] = [];
  const tips: { p: THREE.Vector3; s: number }[] = [];
  const grow = (p: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) => {
    const end = p.clone().addScaledVector(dir, len);
    wood.push(segment(p, end, rad, rad * 0.68));
    if (depth >= 4) {
      tips.push({ p: end, s: 1 });
      return;
    }
    if (depth >= 2) tips.push({ p: p.clone().lerp(end, 0.6), s: 0.7 });
    const n = depth === 0 ? 3 : 2 + (r() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const az = (i / n) * Math.PI * 2 + r() * 1.2;
      const tilt = (0.42 + r() * 0.42) * spread;
      const d = dir.clone().applyAxisAngle(new THREE.Vector3(Math.cos(az), 0, Math.sin(az)), tilt).normalize();
      d.y = Math.max(d.y, 0.12);
      grow(end, d.normalize(), len * (0.66 + r() * 0.14), rad * 0.62, depth + 1);
    }
  };
  grow(new THREE.Vector3(), new THREE.Vector3((r() - 0.5) * 0.3, 1, (r() - 0.5) * 0.3).normalize(), 2.1, 0.24, 0);

  const group = new THREE.Group();
  const trunk = new THREE.Mesh(mergeGeometries(wood), bark);
  trunk.castShadow = true;
  group.add(trunk);

  // many small clusters rather than a few big ones, so the crown reads as blossom, not as balls
  const per = 22;
  const count = tips.length * per;
  const blossom = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, emissive: '#6a2c30', emissiveIntensity: 0.3 }),
    count,
  );
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  let k = 0;
  for (const t of tips)
    for (let i = 0; i < per; i++) {
      const s = (0.09 + r() * 0.12) * t.s;
      const off = new THREE.Vector3(r() - 0.5, (r() - 0.35) * 0.8, r() - 0.5).multiplyScalar(1.5);
      q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3));
      m.compose(t.p.clone().add(off), q, new THREE.Vector3(s * (1 + r() * 0.4), s * 0.8, s));
      blossom.setMatrixAt(k, m);
      blossom.setColorAt(k, PINKS[Math.floor(r() * PINKS.length)]);
      k++;
    }
  blossom.castShadow = true;
  group.add(blossom);
  group.scale.setScalar(scale);
  return group;
}

const needles = new THREE.MeshStandardMaterial({ color: '#17241d', roughness: 1 });

/** a tall sugi cedar, the dark verticals behind country houses */
export function cedar(seed: number, height = 14) {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const rad = (1 - t) * 2.1 + 0.4;
    const g = new THREE.ConeGeometry(rad * (0.9 + r() * 0.2), height * 0.24, 9);
    g.translate((r() - 0.5) * 0.3, height * (0.3 + t * 0.62), (r() - 0.5) * 0.3);
    parts.push(g);
  }
  const trunk = new THREE.CylinderGeometry(0.16, 0.28, height * 0.5, 6);
  trunk.translate(0, height * 0.25, 0);
  const group = new THREE.Group();
  const crown = new THREE.Mesh(mergeGeometries(parts), needles);
  crown.castShadow = true;
  group.add(crown, new THREE.Mesh(trunk, bark));
  return group;
}

const leaf = new THREE.MeshStandardMaterial({ color: '#26331f', roughness: 1 });

/** a clipped azalea mound */
export function shrub(seed: number, size = 1) {
  const r = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.IcosahedronGeometry(0.6 + r() * 0.35, 1);
    g.scale(1.2, 0.72, 1);
    g.translate((r() - 0.5) * 1.3, 0.35 + r() * 0.2, (r() - 0.5) * 0.8);
    parts.push(g);
  }
  const mesh = new THREE.Mesh(mergeGeometries(parts), leaf);
  mesh.scale.setScalar(size);
  mesh.castShadow = true;
  return mesh;
}
