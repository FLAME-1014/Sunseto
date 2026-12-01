/** Fragment shader for the sunset sea: graded sky, sun and glow, cloud streaks, waves and glitter. */
import { NOISE_GLSL } from './world/sky';

export const SEA_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export const SEA_FRAG = /* glsl */ `
uniform vec2 uRes, uSun;
uniform float uTime, uHorizon, uSunR, uGlow, uClouds, uStars, uGrain;
uniform vec3 uTop, uMid, uLow, uSunCol, uSeaDeep;
varying vec2 vUv;
${NOISE_GLSL}
vec3 skyAt(float y){
  float h = clamp(y / (1.0 - uHorizon), 0.0, 1.0);
  vec3 c = mix(uLow, uMid, smoothstep(0.0, 0.32, h));
  return mix(c, uTop, smoothstep(0.28, 1.0, h));
}
void main(){
  vec2 uv = vUv;
  float asp = uRes.x / uRes.y;
  float y = uv.y - uHorizon;
  float sx = (uv.x - uSun.x) * asp;
  vec3 col;
  if (y >= 0.0) {
    col = skyAt(y);
    float r = length(vec2(sx, y - uSun.y));
    col += uSunCol * uGlow * (exp(-r * 3.2) * 0.5 + exp(-r * 14.0) * 0.6);
    vec2 cp = vec2(uv.x * asp * 1.3 + uTime * 0.004, y * 7.5);
    float c = fbm(cp + vec2(fbm(cp * 0.6) * 1.6, 0.0));
    c = smoothstep(0.5, 0.8, c) * uClouds * smoothstep(0.015, 0.1, y);
    vec3 cc = mix(uMid * 0.5, uSunCol * 1.05, clamp(exp(-r * 2.6) * uGlow, 0.0, 1.0));
    col = mix(col, cc, c * 0.78);
    float disc = 1.0 - smoothstep(uSunR * 0.94, uSunR, r);
    col = mix(col, uSunCol * 1.5 + 0.12, disc * step(0.0001, uSunR));
    if (uStars > 0.0) {
      float s = hash2(floor(uv * uRes / 2.0));
      col += step(0.9978, s) * uStars * smoothstep(0.08, 0.5, y / (1.0 - uHorizon));
    }
    col += uSunCol * 0.3 * exp(-y * 70.0) * uGlow;
  } else {
    float dy = -y;
    float depth = 0.04 / (dy + 0.012);
    vec2 wp = vec2(sx * depth * 3.0, depth * 2.0 + uTime * 0.22);
    float w = fbm(wp * vec2(1.0, 4.2) + vec2(uTime * 0.04, 0.0));
    float w2 = noise(wp * vec2(3.2, 13.0) - vec2(0.0, uTime * 0.5));
    float far = smoothstep(0.0, 0.55, dy / uHorizon);
    vec3 refl = skyAt(dy * (0.6 + w * 0.7)) * 0.86;
    col = mix(refl, uSeaDeep, far * 0.88);
    float spread = max(uSunR, 0.03) * 1.15 + dy * 0.2;
    float column = exp(-pow(sx / spread, 2.0));
    float sparkle = smoothstep(0.64, 0.95, w2 * 0.75 + w * 0.45);
    // glitter lives out on the water; close to the viewer the waves are too broad to sparkle
    float nearFade = 1.0 - smoothstep(0.12, 0.55, dy / uHorizon);
    col += uSunCol * uGlow * column * (0.12 + sparkle * 1.2 * nearFade) * (1.0 - far * 0.55);
    col += (w - 0.5) * 0.09 * (1.0 - far * 0.7) * (0.4 + uGlow);
    col += uSunCol * 0.18 * exp(-dy * 90.0) * uGlow;
  }
  col += (hash2(uv * uRes + 0.37) - 0.5) * uGrain;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
  #include <colorspace_fragment>
}`;
