/** Sky dome: graded dusk colours, the sun and its glow, drifting cloud bands and stars. */
import * as THREE from 'three';

export const NOISE_GLSL = /* glsl */ `
float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * noise(p); p = p * 2.03 + 11.3; a *= 0.5; } return s; }
`;

export interface SkyPreset {
  zenith: string;
  mid: string;
  horizon: string;
  ground: string;
  sun: string;
  glow: number;
  clouds: number;
  cloudLight: number;
  stars: number;
  sunSize: number;
}

export function createSky() {
  const uniforms = {
    uZenith: { value: new THREE.Color() },
    uMid: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uGround: { value: new THREE.Color() },
    uSunColor: { value: new THREE.Color() },
    uSun: { value: new THREE.Vector3(0, 0.1, -1) },
    uGlow: { value: 1 },
    uClouds: { value: 0.6 },
    uCloudLight: { value: 1 },
    uStars: { value: 0 },
    uSunSize: { value: 0.0015 },
    uTime: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){
        vDir = position;
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenith, uMid, uHorizon, uGround, uSunColor, uSun;
      uniform float uGlow, uClouds, uCloudLight, uStars, uSunSize, uTime;
      varying vec3 vDir;
      ${NOISE_GLSL}
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.2, h));
        col = mix(col, uZenith, smoothstep(0.16, 0.72, h));
        col = mix(col, uGround, smoothstep(0.0, -0.06, h));
        float s = max(dot(d, normalize(uSun)), 0.0);
        col += uSunColor * (pow(s, 5.0) * 0.3 + pow(s, 40.0) * 0.55 + pow(s, 400.0) * 0.6) * uGlow;
        if (h > 0.0) {
          vec2 uv = d.xz / (h + 0.1) * 1.4 + vec2(uTime * 0.006, 0.0);
          float c = fbm(uv * vec2(0.55, 1.9));
          c = smoothstep(0.5, 0.82, c) * uClouds * smoothstep(0.0, 0.06, h) * (1.0 - smoothstep(0.3, 0.75, h));
          vec3 cc = mix(uMid * 0.72, uSunColor * 1.15, clamp(pow(s, 3.0) * uCloudLight + 0.12 * uCloudLight, 0.0, 1.0));
          col = mix(col, cc, c * 0.82);
        }
        float disc = smoothstep(1.0 - uSunSize, 1.0 - uSunSize * 0.6, s) * step(-0.004, h);
        col = mix(col, uSunColor * 1.8, disc);
        if (uStars > 0.0) {
          float r = hash(floor(d * 420.0));
          col += vec3(step(0.9972, r) * uStars * smoothstep(0.06, 0.4, h));
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  const set = (p: SkyPreset, sunDir: THREE.Vector3) => {
    uniforms.uZenith.value.set(p.zenith);
    uniforms.uMid.value.set(p.mid);
    uniforms.uHorizon.value.set(p.horizon);
    uniforms.uGround.value.set(p.ground);
    uniforms.uSunColor.value.set(p.sun);
    uniforms.uSun.value.copy(sunDir);
    uniforms.uGlow.value = p.glow;
    uniforms.uClouds.value = p.clouds;
    uniforms.uCloudLight.value = p.cloudLight;
    uniforms.uStars.value = p.stars;
    uniforms.uSunSize.value = p.sunSize;
  };
  return { mesh, uniforms, set };
}
