/** The neighbourhood that joins the drawing: plots appear, houses and flats rise, the cable runs between them. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { smooth } from '../../model/math';
import { BATTERY_FOOT } from './home';
import { box, hipGeo, hipHatch, ORANGE, ribbon, shadowOf, solid, type Inks } from './parts';

type Plot = [x: number, z: number, w: number, d: number, floors: number];

/** floors 0 is a tiled house, otherwise a block of flats */
const PLOTS: Plot[] = [
  [-12, -16, 8, 6, 0], [0, -16, 9, 6, 0], [13, -16, 8, 7, 2],
  [-10, -29, 8, 6, 0], [3, -29, 8, 8, 3], [16, -29, 9, 7, 3], [28, -29, 8, 6, 0],
  [25, -2, 7, 7, 2], [25, 11, 9, 6, 1], [27, -15, 8, 7, 3], [39, -5, 7, 6, 0], [-22, -5, 8, 6, 0],
];

const CABLES: [number, number][][] = [
  [BATTERY_FOOT, [7.5, BATTERY_FOOT[1]], [7.5, -9], [19.5, -9], [19.5, -22], [35, -22]],
  [[7.5, -9], [-5.5, -9], [-5.5, -22.5]],
  [[19.5, -9], [32.5, -9], [32.5, 5]],
];

export function isoTown(inks: Inks) {
  const group = new THREE.Group();
  const windowMat = new THREE.MeshBasicMaterial({ color: '#120d18' });
  const items = PLOTS.map(([x, z, w, d, floors]) => {
    const plotMat = inks.faint.clone();
    const shadowMat = inks.shadow.clone();
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w + 2, d + 2)), plotMat);
    outline.rotation.x = -Math.PI / 2;
    outline.position.set(x, 0.01, z);
    const h = floors ? floors * 2.3 : 3.6;
    const shadow = shadowOf({ ...inks, shadow: shadowMat }, w, d, h, x, z);
    const body = floors ? flats(inks, w, d, floors, windowMat) : house(inks, w, d);
    body.position.set(x, 0, z);
    body.visible = false;
    group.add(outline, shadow, body);
    return { plotMat, shadowMat, body, delay: Math.min(1, Math.hypot(x, z) / 42) };
  });
  const cableMat = new THREE.MeshBasicMaterial({ color: ORANGE });
  const cables = CABLES.map((path) => ribbon(path, 0.42, cableMat));
  for (const c of cables) group.add(c.mesh);

  /** p is the progress through the pinned card (0..1) */
  const update = (p: number) => {
    for (const it of items) {
      const plot = smooth(p, 0.24 + it.delay * 0.1, 0.34 + it.delay * 0.1);
      const rise = smooth(p, 0.36 + it.delay * 0.16, 0.46 + it.delay * 0.16);
      it.plotMat.opacity = plot * 0.6;
      it.shadowMat.opacity = rise;
      it.body.visible = rise > 0.001;
      it.body.scale.y = Math.max(0.001, rise);
    }
    cables[0].reveal(smooth(p, 0.12, 0.62));
    cables[1].reveal(smooth(p, 0.42, 0.66));
    cables[2].reveal(smooth(p, 0.48, 0.72));
  };
  return { group, update };
}

function house(inks: Inks, w: number, d: number) {
  const g = new THREE.Group();
  const roof = { hw: w / 2 + 0.5, hd: d / 2 + 0.5, rh: w * 0.22, y: 2.5, rise: 1.5 };
  g.add(solid(box(w + 0.3, 0.3, d + 0.3, 0, 0, 0), inks.fill, inks.line));
  g.add(solid(box(w, 2.2, d, 0, 0.3, 0), inks.fill, inks.line));
  g.add(solid(hipGeo(roof), inks.fill, inks.line, 1));
  g.add(new THREE.LineSegments(hipHatch(roof, 0.36), inks.faint));
  return g;
}

function flats(inks: Inks, w: number, d: number, floors: number, windowMat: THREE.Material) {
  const g = new THREE.Group();
  const fh = 2.3;
  const wins: THREE.BufferGeometry[] = [];
  for (let f = 0; f < floors; f++) {
    g.add(solid(box(w, fh - 0.16, d, 0, f * fh, 0), inks.fill, inks.line));
    g.add(solid(box(w + 0.3, 0.16, d + 0.3, 0, f * fh + fh - 0.16, 0), inks.fill, inks.line));
    for (let i = 0; i < Math.floor(w / 1.6); i++) {
      if ((i * 7 + f * 3) % 4 === 1) continue;
      wins.push(new THREE.PlaneGeometry(0.5, 0.42).translate(-w / 2 + 0.9 + i * 1.6, f * fh + 1.1, d / 2 + 0.02));
    }
    for (let i = 0; i < Math.floor(d / 1.6); i++) {
      if ((i * 5 + f) % 3 === 2) continue;
      wins.push(new THREE.PlaneGeometry(0.5, 0.42).rotateY(Math.PI / 2).translate(w / 2 + 0.02, f * fh + 1.1, -d / 2 + 0.9 + i * 1.6));
    }
  }
  const top = floors * fh;
  g.add(solid(box(w * 0.32, 0.7, d * 0.3, -w * 0.12, top, -d * 0.08), inks.fill, inks.line));
  if (wins.length) g.add(new THREE.Mesh(mergeGeometries(wins), windowMat));
  return g;
}
