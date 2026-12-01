/**
 * One procedural world holds the Sunseto home, its street, the Kyoto skyline and the Shiga
 * farmhouse. Every house view renders this same scene with its own camera, light and hour.
 */
import * as THREE from 'three';
import { clamp, smooth } from '../../model/math';
import type { GLView, ViewFrame } from '../types';
import { buildFarm, paddy, pole } from './farm';
import { buildHome, HOUSE, toro } from './house';
import { FARM, frame, LOOKS, SKIES, sunDir, type SkyName } from './looks';
import { createMaterials } from './materials';
import { hills, neighbour, pagoda, rain } from './props';
import { createSky } from './sky';
import { cedar, sakura, shrub } from './trees';

export type World = ReturnType<typeof createWorld>;

export function createWorld() {
  const M = createMaterials();
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#e7b4a4', 0.006);
  const sky = createSky();
  scene.add(sky.mesh);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(sky.mesh.geometry, sky.mesh.material));

  const hemi = new THREE.HemisphereLight('#f3c4bc', '#3a2630', 1);
  const sun = new THREE.DirectionalLight('#ffc49a', 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 160 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(hemi, sun, sun.target);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(320, 600), M.ground);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -200);
  ground.receiveShadow = true;
  const front = new THREE.Mesh(new THREE.PlaneGeometry(320, 120), M.ground);
  front.rotation.x = -Math.PI / 2;
  front.position.set(0, 0, 160);
  front.receiveShadow = true;
  scene.add(ground, front);

  // the home and its garden
  const home = buildHome(M);
  scene.add(home.group);
  const tree = (seed: number, x: number, z: number, s: number, spread = 1) => {
    const t = sakura(seed, s, spread);
    t.position.set(x, 0, z);
    scene.add(t);
  };
  tree(11, -10.5, -1.5, 1.75, 1.1);
  tree(23, 11.2, -2.5, 1.6, 1.15);
  tree(5, 1.5, -9, 1.9, 1.2);
  tree(41, -11.2, 7.5, 1.15);
  tree(57, 10.6, 7.8, 1.0);
  const lantern = toro(M);
  lantern.position.set(-5.4, 0, 7.4);
  scene.add(lantern);
  const r = (n: number) => ((Math.sin(n * 91.7) + 1) / 2);
  for (let i = 0; i < 9; i++) {
    const s = shrub(100 + i, 0.8 + r(i) * 0.6);
    s.position.set(-9 + i * 2.3 + r(i + 4) * 0.8, 0, 6 + r(i + 9) * 2.2);
    if (Math.abs(s.position.x) > 1.6) scene.add(s);
  }
  for (let i = 0; i < 7; i++) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.1, 10), M.stone);
    st.position.set(Math.sin(i) * 0.4, 0.05, 5.8 + i * 1.05);
    st.receiveShadow = true;
    scene.add(st);
  }
  const fence = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.1, 14), M.darkWood);
  fence.position.set(HOUSE.w / 2 + 2.6, 1.05, 0.5);
  fence.castShadow = fence.receiveShadow = true;
  scene.add(fence);

  // the street and the skyline
  const plots: [number, number, number, number, number][] = [
    [-20, -3, 9, 7, 0], [19, -1, 8, 7, 0], [-14, -17, 11, 8, 0], [4, -21, 12, 8, 1], [21, -18, 9, 7, 0],
    [-30, -14, 8, 8, 1], [-5, -33, 10, 7, 0], [15, -35, 11, 8, 0], [-22, -34, 9, 7, 1], [30, -32, 8, 7, 0],
  ];
  plots.forEach(([x, z, w, d, rot], i) => {
    const n = neighbour(M, 300 + i, w, d);
    n.position.set(x, 0, z);
    n.rotation.y = rot ? Math.PI / 2 : 0;
    scene.add(n);
  });
  const pg = pagoda(M);
  pg.position.set(-5, 0, -58);
  scene.add(pg);
  scene.add(hills(3, -170, 900, 34, '#6a5a7e'), hills(8, -260, 1100, 60, '#57496e'), hills(15, -380, 1400, 90, '#4a3e62'));

  // the farmhouse in Shiga, far down the valley
  const farm = buildFarm(M);
  const at = new THREE.Vector3(...FARM);
  farm.group.position.copy(at);
  scene.add(farm.group, paddy(M, farm.group, farm.windows, at));
  [[-7, -7, 17], [-3.5, -9, 19], [4, -8.5, 16], [8, -6, 14], [-10, -4, 13]].forEach(([x, z, h], i) => {
    const c = cedar(60 + i, h);
    c.position.set(at.x + x, 0, at.z + z);
    scene.add(c);
  });
  const pl = pole(M, 9.5, [new THREE.Vector3(-30, 8.5, 0), new THREE.Vector3(-6.5, 5.4, -3.4)]);
  pl.position.set(at.x + 7.5, 0, at.z + 6.5);
  scene.add(pl);
  const drops = rain();
  scene.add(drops.lines);

  const envs = new Map<SkyName, THREE.Texture>();
  let pmrem: THREE.PMREMGenerator | null = null;
  const env = (renderer: THREE.WebGLRenderer, name: SkyName) => {
    let tex = envs.get(name);
    if (tex) return tex;
    const vp = renderer.getViewport(new THREE.Vector4());
    const sc = renderer.getScissor(new THREE.Vector4());
    pmrem ??= new THREE.PMREMGenerator(renderer);
    tex = pmrem.fromScene(envScene, 0, 1, 1000).texture;
    envs.set(name, tex);
    renderer.setRenderTarget(null);
    renderer.setViewport(vp);
    renderer.setScissor(sc);
    return tex;
  };

  const tmp = new THREE.Vector3();
  function view(kind: string): GLView {
    const look = LOOKS[kind] ?? LOOKS.hero;
    const camera = new THREE.PerspectiveCamera(look.cam.fov, 1, 0.1, 2000);
    return {
      render(renderer, f: ViewFrame) {
        const p = f.reduced ? 0.35 : kind === 'hero' ? clamp((f.through - 0.5) * 2) : f.through;
        const fr = frame(f.narrow && look.narrow ? look.narrow : look.cam, p, look.at);
        camera.aspect = f.w / f.h;
        // keep the framing's width on tall screens
        const fit = camera.aspect < 1 ? Math.min(1.45, 1 / Math.sqrt(camera.aspect)) : 1;
        camera.fov = fr.fov * fit;
        camera.position.set(...fr.pos);
        camera.lookAt(...fr.target);
        camera.updateProjectionMatrix();

        const sd = sunDir(look.sunAz, look.sunEl);
        sky.set(SKIES[look.sky], tmp.set(...sd));
        sky.uniforms.uTime.value = f.t;
        sky.mesh.position.copy(camera.position);
        const lightDir = tmp.set(sd[0], Math.max(sd[1], 0.12), sd[2]).normalize();
        sun.target.position.set(...fr.target);
        sun.position.copy(sun.target.position).addScaledVector(lightDir, 80);
        sun.color.set(look.sun[0]);
        sun.intensity = look.sun[1];
        hemi.color.set(look.hemi[0]);
        hemi.groundColor.set(look.hemi[1]);
        hemi.intensity = look.hemi[2];
        const fog = scene.fog as THREE.FogExp2;
        fog.color.set(look.fog[0]);
        fog.density = look.fog[1];
        renderer.toneMappingExposure = look.exposure;

        const flicker = f.reduced ? 1 : 0.94 + 0.06 * Math.sin(f.t * 7.3) * Math.sin(f.t * 3.1);
        M.shoji.emissiveIntensity = M.koshi.emissiveIntensity = look.shoji;
        M.lantern.emissiveIntensity = look.lanterns * flicker;
        M.toroLight.emissiveIntensity = look.lanterns * 0.6 * flicker;
        for (const l of home.lanternLights) l.intensity = look.lanterns * 1.4 * flicker;
        M.panel.emissiveIntensity = kind === 'hero' ? smooth(p, 0.1, 0.6) * 0.35 : kind === 'aerial' ? 0.12 : 0;
        farm.setLit(look.windows === 'scroll' ? (f.reduced ? 1 : smooth(f.through, 0.22, 0.62)) : look.windows);
        drops.lines.visible = !!look.rain;
        drops.uniforms.uTime.value = f.t;
        drops.uniforms.uCenter.value.copy(camera.position);
        scene.environment = env(renderer, look.sky);
        renderer.render(scene, camera);
      },
    };
  }
  return { view: (kind: string, _slot: string) => view(kind) };
}
