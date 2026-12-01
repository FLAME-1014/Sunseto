/** Materials shared by every building in the world, so a look can relight them all at once. */
import * as THREE from 'three';
import { gravelTex, koshiTex, norenTex, panelTex, plasterTex, shojiTex, tileTex, woodTex } from './textures';

function repeat(t: THREE.Texture, x: number, y: number) {
  const c = t.clone();
  c.repeat.set(x, y);
  c.needsUpdate = true;
  return c;
}

export function createMaterials() {
  const lit = (map: THREE.Texture) =>
    new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffb469', emissiveIntensity: 1, roughness: 0.9 });
  const m = {
    tile: new THREE.MeshStandardMaterial({ map: tileTex(), color: '#b7b4c8', roughness: 0.55, metalness: 0.15, side: THREE.DoubleSide }),
    ridge: new THREE.MeshStandardMaterial({ color: '#34333f', roughness: 0.6, metalness: 0.1 }),
    plaster: new THREE.MeshStandardMaterial({ map: repeat(plasterTex(), 3, 1), roughness: 0.95 }),
    wood: new THREE.MeshStandardMaterial({ map: woodTex(), color: '#b08a70', roughness: 0.85 }),
    darkWood: new THREE.MeshStandardMaterial({ map: woodTex(), color: '#6a5248', roughness: 0.8 }),
    deck: new THREE.MeshStandardMaterial({ map: repeat(woodTex(), 6, 1), color: '#c79d7a', roughness: 0.7 }),
    stone: new THREE.MeshStandardMaterial({ color: '#8d8580', roughness: 1 }),
    ground: new THREE.MeshStandardMaterial({ map: repeat(gravelTex(), 60, 60), color: '#7a6e6a', roughness: 1 }),
    shoji: lit(shojiTex()),
    koshi: lit(koshiTex()),
    noren: new THREE.MeshStandardMaterial({ map: norenTex(), roughness: 0.9, side: THREE.DoubleSide }),
    panel: new THREE.MeshStandardMaterial({ map: panelTex(), roughness: 0.22, metalness: 0.55, emissive: '#ff9a5a', emissiveIntensity: 0, emissiveMap: panelTex() }),
    alu: new THREE.MeshStandardMaterial({ color: '#aeb3bf', roughness: 0.35, metalness: 0.8 }),
    battery: new THREE.MeshStandardMaterial({ color: '#efe8dc', roughness: 0.42 }),
    led: new THREE.MeshBasicMaterial({ color: '#9fffd6' }),
    lantern: new THREE.MeshStandardMaterial({ color: '#ffcf9a', emissive: '#ff7a3a', emissiveIntensity: 2, roughness: 0.7 }),
    lanternCap: new THREE.MeshStandardMaterial({ color: '#1c1410', roughness: 0.6 }),
    toroLight: new THREE.MeshStandardMaterial({ color: '#c9a27a', emissive: '#ffae5c', emissiveIntensity: 1, roughness: 1 }),
    window: new THREE.MeshBasicMaterial({ map: shojiTex(), side: THREE.DoubleSide }),
    water: new THREE.MeshStandardMaterial({ color: '#0d1426', roughness: 0.06, metalness: 0.92, transparent: true, opacity: 0.74 }),
    deep: new THREE.MeshBasicMaterial({ color: '#04050a' }),
    wire: new THREE.LineBasicMaterial({ color: '#0d0b10' }),
  };
  return m;
}

export type Materials = ReturnType<typeof createMaterials>;
