/** Floating navigation: dark/light glass by what is underneath, current section, mobile menu. */
import type { ScrollEngine, Tracked } from '../scroll/engine';

const HEADER_LINE = 36;

export function initNav(engine: ScrollEngine) {
  const header = document.getElementById('header');
  if (!header) return;

  // pill colour follows the section under it; sticky panels count for their whole scroll track
  const zones: { t: Tracked; dark: boolean }[] = [];
  document.querySelectorAll<HTMLElement>('[data-nav]').forEach((el) => {
    const sticky = el.matches('.hiw-intro, .hiw-card');
    const box = sticky ? (el.parentElement as HTMLElement) : el;
    zones.push({ t: engine.add(box), dark: el.dataset.nav === 'dark' });
  });

  const links = [...header.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]')];
  const ids = [...new Set(links.map((a) => a.hash.slice(1)))];
  const sections = ids
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => !!el)
    .map((el) => ({ id: el.id, t: engine.add(el) }));

  let dark: boolean | undefined;
  let current: string | undefined;
  engine.onFrame((y, vh) => {
    let d = false;
    for (const z of zones) if (z.t.docTop <= y + HEADER_LINE && z.t.docTop + z.t.height > y + HEADER_LINE) d = z.dark;
    if (d !== dark) header.classList.toggle('dark', (dark = d));
    let cur = '';
    const line = y + vh * 0.4;
    for (const s of sections) if (s.t.docTop <= line && s.t.docTop + s.t.height > line) cur = s.id;
    if (cur !== current) {
      current = cur;
      for (const a of links) {
        if (a.hash === `#${cur}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    }
  });

  mobileMenu(header);
}

function mobileMenu(header: HTMLElement) {
  const btn = header.querySelector<HTMLButtonElement>('.menu-btn');
  const menu = header.querySelector<HTMLElement>('#mobile-menu');
  if (!btn || !menu) return;
  const set = (open: boolean, focusButton = false) => {
    btn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    if (open) menu.querySelector<HTMLElement>('a')?.focus();
    else if (focusButton) btn.focus();
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) set(false);
  });
  header.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) set(false, true);
  });
  document.addEventListener('click', (e) => {
    if (!menu.hidden && !header.contains(e.target as Node)) set(false);
  });
  matchMedia('(min-width: 901px)').addEventListener('change', (e) => e.matches && set(false));
}
