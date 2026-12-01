/**
 * Step 2, "We fit it": an isometric line drawing. The pinned card starts close on the house with
 * its new panels and battery, then pulls back while the neighbourhood rises and the cable joins it.
 */
import * as THREE from 'three';
import { lerp, smooth } from '../../model/math';
import type { GLView } from '../types';
import { isoHome } from './home';
import { createInks } from './parts';
import { isoTown } from './town';

export function createIso(): GLView {
  const inks = createInks();
  const scene = new THREE.Scene();
  const home = isoHome(inks);
  const town = isoTown(inks);
  scene.add(home.group, town.group);
  // flat inks: no tone mapping, the colours stay exactly as drawn
  scene.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    for (const x of m ? ([] as THREE.Material[]).concat(m) : []) x.toneMapped = false;
  });
  for (const m of [inks.line, inks.faint, inks.fill, inks.shadow]) m.toneMapped = false;

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -300, 300);
  const target = new THREE.Vector3();
  return {
    render(renderer, f) {
      const p = f.pin;
      town.update(p);
      const z = smooth(p, 0.06, 0.62);
      const az = (lerp(30, 45, z) * Math.PI) / 180;
      const el = (lerp(27, 34, z) * Math.PI) / 180;
      target.set(lerp(0.4, 9.5, z), lerp(1.6, 0, z), lerp(0.6, -8.5, z));
      camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(120).add(target);
      camera.lookAt(target);
      const half = lerp(7.4, 22, z);
      const aspect = f.w / f.h;
      // on tall or square drawings keep the width, so the street never gets cut off
      const hw = aspect < 1.4 ? half * 1.4 : half * aspect;
      const hh = hw / aspect;
      Object.assign(camera, { left: -hw, right: hw, top: hh, bottom: -hh });
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    },
  };
}
