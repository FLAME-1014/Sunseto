/** The shared WebGL renderer and the factory that turns a slot kind into a live drawing. */
import * as THREE from 'three';
import type { GLView, ViewFrame } from './types';

export interface Shared {
  draw(view: GLView, f: ViewFrame, ctx: CanvasRenderingContext2D): void;
}

export function createShared(onLost: () => void): Shared {
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  // the line drawing of step 2 sits on the card's own background; every other view paints its sky
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setScissorTest(true);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    onLost();
  });
  let W = 0;
  let H = 0;
  return {
    draw(view, f, ctx) {
      if (f.w > W || f.h > H) {
        W = Math.max(W, f.w);
        H = Math.max(H, f.h);
        renderer.setSize(W, H, false);
      }
      renderer.setViewport(0, 0, f.w, f.h);
      renderer.setScissor(0, 0, f.w, f.h);
      view.render(renderer, f);
      // copy straight away, before the browser clears the drawing buffer; 'copy' replaces the last frame
      ctx.globalCompositeOperation = 'copy';
      ctx.drawImage(canvas, 0, H - f.h, f.w, f.h, 0, 0, f.w, f.h);
    },
  };
}

const HOUSE_VIEWS = new Set(['hero', 'home-dusk', 'battery-wall', 'aerial', 'battery-alley', 'farm-dusk', 'storm']);

let world: Promise<import('./world/world').World> | null = null;

export async function buildView(kind: string, el: HTMLElement): Promise<GLView> {
  if (HOUSE_VIEWS.has(kind)) {
    world ??= import('./world/world').then((m) => m.createWorld());
    const w = await world;
    return w.view(kind, el.dataset.slot ?? '');
  }
  if (kind === 'iso') return (await import('./iso/iso')).createIso();
  const sea = await import('./sea');
  return sea.createSea(kind === 'sea-price' ? 'price' : kind === 'sea-footer' ? 'footer' : 'phone');
}
