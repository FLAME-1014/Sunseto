import type { WebGLRenderer } from 'three';

/** what a drawing gets each frame */
export interface ViewFrame {
  /** pixel size of the drawing */
  w: number;
  h: number;
  /** 0 as the slot enters from below, 1 once it has left through the top */
  through: number;
  /** 0 as the slot enters, 1 once its top is 30% down the screen */
  enter: number;
  /** progress through a pinned track (step 2), otherwise equal to `through` */
  pin: number;
  /** seconds since the drawings started */
  t: number;
  narrow: boolean;
  reduced: boolean;
}

/** a live WebGL drawing rendered through the shared renderer */
export interface GLView {
  render(renderer: WebGLRenderer, f: ViewFrame): void;
}

/** a 2D canvas drawing, redrawn only when its size changes */
export type Draw2D = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
