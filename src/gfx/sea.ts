/**
 * The sunset sea drawn in three places: the phone screen of step 1, the pricing sky (darker the
 * further into the night a plan carries you) and the footer, where the sun sets as you arrive.
 */
import * as THREE from 'three';
import { lerp } from '../model/math';
import { sky } from '../ui/pricing';
import type { GLView } from './types';
import { SEA_FRAG, SEA_VERT } from './sea-glsl';

type Variant = 'phone' | 'price' | 'footer';

interface Palette {
  top: string;
  mid: string;
  low: string;
  sun: string;
  deep: string;
  glow: number;
  stars: number;
}

const DUSK: Palette = { top: '#4a2c6c', mid: '#a24c6c', low: '#f2b88c', sun: '#ffc89a', deep: '#2c1a3c', glow: 0.75, stars: 0 };
const NIGHT: Palette = { top: '#0a0c2a', mid: '#221a46', low: '#4c3462', sun: '#6a5aa0', deep: '#0c0a1c', glow: 0.18, stars: 0.85 };

const VARIANTS: Record<Variant, Palette & { horizon: number; sunX: number; sunY: [number, number]; sunR: number; clouds: number; grain: number }> = {
  phone: { top: '#3a2a6e', mid: '#b4508a', low: '#ff9c5a', sun: '#ffbe6a', deep: '#2a1640', glow: 0.9, stars: 0, horizon: 0.36, sunX: 0.5, sunY: [0.04, 0.0], sunR: 0.11, clouds: 0.25, grain: 0.02 },
  price: { ...DUSK, horizon: 0.35, sunX: 0.5, sunY: [-0.05, -0.05], sunR: 0, clouds: 0.35, grain: 0.04 },
  footer: { top: '#7a6a90', mid: '#d49a8a', low: '#f2b47c', sun: '#ffe2b0', deep: '#2e1d33', glow: 1.0, stars: 0, horizon: 0.475, sunX: 0.668, sunY: [0.13, 0.075], sunR: 0.026, clouds: 0.8, grain: 0.015 },
};

export function createSea(variant: Variant): GLView {
  const v = VARIANTS[variant];
  const c = (hex: string) => ({ value: new THREE.Color(hex) });
  const uniforms = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uSun: { value: new THREE.Vector2(v.sunX, v.sunY[0]) },
    uTime: { value: 0 },
    uHorizon: { value: v.horizon },
    uSunR: { value: v.sunR },
    uGlow: { value: v.glow },
    uClouds: { value: v.clouds },
    uStars: { value: v.stars },
    uGrain: { value: v.grain },
    uTop: c(v.top),
    uMid: c(v.mid),
    uLow: c(v.low),
    uSunCol: c(v.sun),
    uSeaDeep: c(v.deep),
  };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: SEA_VERT, fragmentShader: SEA_FRAG, depthTest: false, depthWrite: false });
  const scene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  scene.add(quad);
  const camera = new THREE.Camera();

  const night = Object.fromEntries(
    (['top', 'mid', 'low', 'sun', 'deep'] as const).map((k) => [k, [new THREE.Color(DUSK[k]), new THREE.Color(NIGHT[k])]]),
  ) as Record<'top' | 'mid' | 'low' | 'sun' | 'deep', [THREE.Color, THREE.Color]>;

  return {
    render(renderer, f) {
      uniforms.uRes.value.set(f.w, f.h);
      uniforms.uTime.value = f.t;
      if (variant === 'price') {
        const d = Math.pow(sky.depth, 0.85);
        uniforms.uTop.value.lerpColors(...night.top, d);
        uniforms.uMid.value.lerpColors(...night.mid, d);
        uniforms.uLow.value.lerpColors(...night.low, d);
        uniforms.uSunCol.value.lerpColors(...night.sun, d);
        uniforms.uSeaDeep.value.lerpColors(...night.deep, d);
        uniforms.uGlow.value = lerp(DUSK.glow, NIGHT.glow, d);
        uniforms.uStars.value = lerp(0, NIGHT.stars, d);
      } else {
        uniforms.uSun.value.y = lerp(v.sunY[0], v.sunY[1], f.reduced ? 1 : f.enter);
      }
      renderer.render(scene, camera);
    },
  };
}
