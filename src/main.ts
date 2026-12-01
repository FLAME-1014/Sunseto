import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/600.css';
import '@fontsource/jetbrains-mono/400.css';
import './styles/base.css';
import './styles/nav-hero.css';
import './styles/sections.css';
import './styles/motion.css';
import './styles/responsive.css';

import { ScrollEngine } from './scroll/engine';
import { motion } from './scroll/motion';
import { lineReveals, scrambles } from './scroll/text';
import { initConsult } from './ui/consult';
import { initNav } from './ui/nav';
import { initPetals } from './ui/petals';
import { initPricing } from './ui/pricing';

const params = new URLSearchParams(location.search);
const reduced = params.has('reduced-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
root.classList.add('js');
root.classList.toggle('rm', reduced);

const engine = new ScrollEngine(reduced);
initNav(engine);
initConsult();
initPricing(reduced);
if (!reduced) {
  lineReveals(engine);
  scrambles(engine);
  motion(engine);
  initPetals(document.querySelector<HTMLCanvasElement>('.petals'));
}
engine.start();

// the drawings load after the page has painted, so text and forms never wait for them
const startGfx = () =>
  import('./gfx/index').then((m) => m.startGfx(engine, { reduced, webgl: !params.has('no-webgl') }));
if ('requestIdleCallback' in window) requestIdleCallback(startGfx, { timeout: 900 });
else setTimeout(startGfx, 200);
