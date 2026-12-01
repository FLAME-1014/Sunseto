/** The neighbourhood around the home: pagoda, roofs of the street, hills, rain. */
import * as THREE from 'three';
import { rng } from '../../model/math';
import { addRoof, roofOf } from './house';
import type { Materials } from './materials';

/** a five-storey pagoda for the Kyoto skyline */
export function pagoda(M: Materials) {
  const g = new THREE.Group();
  let y = 0;
  const base = new THREE.Mesh(new THREE.BoxGeometry(7, 1, 7), M.stone);
  base.position.y = 0.5;
  g.add(base);
  y = 1;
  for (let i = 0; i < 5; i++) {
    const s = 1 - i * 0.11;
    const core = new THREE.Mesh(new THREE.BoxGeometry(4 * s, 2.4, 4 * s), M.darkWood);
    core.position.y = y + 1.2;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6 * s * 1.25, 1.5, 4, 1, true), M.ridge);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = y + 2.75;
    g.add(core, roof);
    y += 2.9;
  }
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 6, 6), M.ridge);
  spire.position.y = y + 3;
  g.add(spire);
  for (let k = 0; k < 7; k++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 6, 16), M.ridge);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y + 1 + k * 0.6;
    g.add(ring);
  }
  g.traverse((o) => (o.castShadow = true));
  return g;
}

/** a plain neighbouring house with a hipped tile roof and a lit screen or two */
export function neighbour(M: Materials, seed: number, w: number, d: number) {
  const r = rng(seed);
  const g = new THREE.Group();
  const h = 2.8 + r() * 0.6;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), r() < 0.5 ? M.plaster : M.darkWood);
  body.position.y = h / 2;
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  addRoof(g, { ...roofOf(w, d, h + 0.1, 1.8 + r() * 0.8, 0.9), pitch: 0.5 }, M);
  const n = Math.floor(w / 3);
  for (let i = 0; i < n; i++) {
    if (r() < 0.45) continue;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.7), M.shoji);
    s.position.set(-w / 2 + (i + 0.5) * (w / n), 1.5, d / 2 + 0.02);
    g.add(s);
  }
  return g;
}

/** layered hills that fade into the evening haze */
export function hills(seed: number, z: number, width: number, height: number, color: string) {
  const r = rng(seed);
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, -20);
  const n = 90;
  const ph = [r() * 6, r() * 6, r() * 6];
  for (let i = 0; i <= n; i++) {
    const x = -width / 2 + (i / n) * width;
    const t = i / n;
    const y = height * (0.55 + 0.3 * Math.sin(t * 7 + ph[0]) + 0.15 * Math.sin(t * 19 + ph[1]) + 0.06 * Math.sin(t * 47 + ph[2]));
    shape.lineTo(x, y);
  }
  shape.lineTo(width / 2, -20);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color }));
  m.position.z = z;
  return m;
}

/** falling rain as short streaks around the camera; the shader moves them so nothing is updated per drop */
export function rain(count = 2200) {
  const pos = new Float32Array(count * 6);
  const end = new Float32Array(count * 2);
  const r = rng(77);
  for (let i = 0; i < count; i++) {
    const x = (r() - 0.5) * 34;
    const y = r() * 22;
    const z = (r() - 0.5) * 34;
    pos.set([x, y, z, x, y, z], i * 6);
    end.set([0, 1], i * 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  const uniforms = { uTime: { value: 0 }, uCenter: { value: new THREE.Vector3() } };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aEnd; uniform float uTime; uniform vec3 uCenter;
      void main(){
        vec3 p = position;
        p.y = mod(p.y - uTime * 16.0, 22.0) - aEnd * 0.6;
        p.x += aEnd * 0.1;
        p.xz += uCenter.xz;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `void main(){ gl_FragColor = vec4(0.62, 0.7, 0.92, 0.32); }`,
  });
  const lines = new THREE.LineSegments(g, mat);
  lines.frustumCulled = false;
  return { lines, uniforms };
}
