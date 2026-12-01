/** The customer's home as a line drawing: tile roof, panels, battery, garden and the street pole. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../model/math';
import { box, hipGeo, hipHatch, onFront, ORANGE, shadowOf, solid, type Hip, type Inks } from './parts';

export const ROOF: Hip = { hw: 5.9, hd: 3.9, rh: 3.1, y: 2.9, rise: 2.1 };
/** where the cable leaves the battery */
export const BATTERY_FOOT: [number, number] = [5.15, 1.25];

export function isoHome(inks: Inks) {
  const g = new THREE.Group();
  const plot = new THREE.Mesh(new THREE.PlaneGeometry(22, 16), new THREE.MeshBasicMaterial({ color: '#1a1422', transparent: true, opacity: 0.85 }));
  plot.rotation.x = -Math.PI / 2;
  plot.position.set(0.5, 0, 1.2);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(22, 16)), inks.line);
  edge.rotation.x = -Math.PI / 2;
  edge.position.copy(plot.position).setY(0.01);
  g.add(plot, edge, shadowOf(inks, 11, 7, 4.2, 0.4, -0.2));

  g.add(solid(box(10.8, 0.5, 6.8, 0, 0, 0.2), inks.fill, inks.line));
  g.add(solid(box(9.6, 2.4, 5.8, 0, 0.5, 0), inks.fill, inks.line));
  g.add(solid(hipGeo(ROOF), inks.fill, inks.line, 1));
  g.add(new THREE.LineSegments(hipHatch(ROOF), inks.faint));
  g.add(solid(box(6.6, 0.32, 0.36, 0, ROOF.y + ROOF.rise - 0.1, 0), inks.fill, inks.line));
  for (const s of [-1, 1]) g.add(solid(box(0.4, 0.7, 0.5, s * 3.3, ROOF.y + ROOF.rise - 0.1, 0), inks.fill, inks.line));

  // verandah posts and the lit paper screens behind them
  const posts: number[] = [];
  for (let x = -4.6; x <= 4.7; x += 1.55) posts.push(x, 0.5, 3.25, x, 2.9, 3.25);
  posts.push(-4.8, 2.9, 3.25, 4.8, 2.9, 3.25);
  const lines = new THREE.BufferGeometry();
  lines.setAttribute('position', new THREE.Float32BufferAttribute(posts, 3));
  g.add(new THREE.LineSegments(lines, inks.line));
  const shoji = new THREE.MeshBasicMaterial({ color: '#f2b35c' });
  for (const x of [-3.7, -2.15, 1.75, 3.3]) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.5), shoji);
    s.position.set(x, 1.45, 2.92);
    g.add(s);
  }

  // sixteen panels, two rows of eight, laid into the front slope
  const panelGeo: THREE.BufferGeometry[] = [];
  const tilt = Math.atan2(ROOF.hd, ROOF.rise);
  for (let row = 0; row < 2; row++)
    for (let col = 0; col < 8; col++) {
      const c = onFront(ROOF, -1.9 + col * 0.62, 0.28 + row * 0.27, 0.05);
      panelGeo.push(new THREE.PlaneGeometry(0.56, 0.9).rotateX(-tilt).translate(c.x, c.y, c.z));
    }
  const panels = new THREE.Mesh(mergeGeometries(panelGeo), new THREE.MeshBasicMaterial({ color: ORANGE, side: THREE.DoubleSide }));
  g.add(panels);

  // the battery on the east wall
  const battery = solid(box(0.42, 1.25, 0.9, 4.98, 0.5, 1.25), new THREE.MeshBasicMaterial({ color: ORANGE }), inks.line);
  g.add(battery);

  // a pixel-cut cherry tree, shrubs and stepping stones
  g.add(blossom(9, 160, 1.7, -6.6, 3.6, 2.9, ['#f6c2d6', '#e993b6', '#d36f9b', '#fbe1ea']));
  g.add(blossom(4, 46, 0.7, -4.2, 0.45, 4.7, ['#a9c7a2', '#d5e6cf', '#7fa27c']));
  g.add(blossom(5, 52, 0.8, 3.6, 0.45, 5.6, ['#a9c7a2', '#d5e6cf', '#7fa27c']));
  const trunk = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-6.6, 0, 3.6), new THREE.Vector3(-6.6, 2.2, 3.6)]);
  g.add(new THREE.Line(trunk, inks.line));
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.LineLoop(new THREE.BufferGeometry().setAttribute('position', circle(0.38 - (i % 2) * 0.08)), inks.faint);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(-1.4 + i * 0.5 + Math.sin(i * 2.1) * 0.3, 0.02, 4.6 + i * 0.75);
    g.add(ring);
  }

  // the street pole behind the house, with wires running off the drawing
  const wire: number[] = [-3.2, 0, -5.6, -3.2, 8.6, -5.6, -4.4, 8.1, -5.6, -2, 8.1, -5.6];
  for (const dz of [-0.9, 0, 0.9]) wire.push(-3.2, 8.0, -5.6 + dz * 0.3, -16, 7.4, -5.6 + dz, -3.2, 8.0, -5.6 + dz * 0.3, 11, 7.8, -6.5 + dz);
  const wg = new THREE.BufferGeometry();
  wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3));
  g.add(new THREE.LineSegments(wg, inks.faint));
  return { group: g, battery };
}

function circle(r: number) {
  const p: number[] = [];
  for (let i = 0; i < 16; i++) p.push(Math.cos((i / 16) * Math.PI * 2) * r, Math.sin((i / 16) * Math.PI * 2) * r, 0);
  return new THREE.Float32BufferAttribute(p, 3);
}

/** a cloud of small cubes, like a pixel-cut tree */
function blossom(seed: number, count: number, radius: number, x: number, y: number, z: number, palette: string[]) {
  const r = rng(seed);
  const s = radius * 0.16;
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshBasicMaterial(), count);
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2;
    const u = r() * 2 - 1;
    const k = Math.cbrt(r()) * radius;
    const q = Math.sqrt(1 - u * u);
    m.makeTranslation(x + Math.cos(a) * q * k * 1.15, y + u * k * 0.75, z + Math.sin(a) * q * k);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.set(palette[Math.floor(r() * palette.length)]));
  }
  return mesh;
}
