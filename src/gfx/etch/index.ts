/** The engraved canvas drawings, by slot kind. Each is drawn once per size. */
import type { Draw2D } from '../types';
import { etchRoom, etchSunrise } from './room';
import { etchAerial, etchRain, etchTown } from './scenes';

export const ETCHINGS: Record<string, Draw2D> = {
  'etch-sunrise': etchSunrise,
  'etch-town': etchTown,
  'etch-rain': etchRain,
  'etch-aerial': etchAerial,
  'etch-room': etchRoom,
};
