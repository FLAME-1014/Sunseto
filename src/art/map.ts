import { JAPAN_CITIES, JAPAN_PATH, JAPAN_VIEWBOX } from '../generated/japan';
import { compass } from './svg';

/** links between neighbouring Sunseto regions, drawn as the network (sunseto-network) */
export const NETWORK_EDGES: [string, string][] = [
  ['sapporo', 'aomori'], ['aomori', 'sendai'], ['sendai', 'niigata'], ['sendai', 'tokyo'], ['niigata', 'kanazawa'],
  ['tokyo', 'tateyama'], ['tokyo', 'nagoya'], ['nagoya', 'shiga'], ['kanazawa', 'shiga'], ['shiga', 'kyoto'],
  ['kyoto', 'osaka'], ['osaka', 'onomichi'], ['osaka', 'kochi'], ['onomichi', 'hiroshima'], ['onomichi', 'kochi'],
  ['hiroshima', 'fukuoka'], ['fukuoka', 'kagoshima'],
];

/** places named in the letters and stats get a ring */
export const RINGED = ['kyoto', 'tateyama', 'onomichi', 'shiga', 'sapporo'];

export function japanMap(id: string) {
  const { width: W, height: H } = JAPAN_VIEWBOX;
  const c = (k: string) => {
    const p = JAPAN_CITIES[k];
    if (!p) throw new Error(`unknown city ${k}`);
    return p;
  };
  const edges = NETWORK_EDGES.map(([a, b], i) => {
    const [x1, y1] = c(a), [x2, y2] = c(b);
    const mx = (x1 + x2) / 2 + (y2 - y1) * 0.12, my = (y1 + y2) / 2 - (x2 - x1) * 0.12;
    return `<path class="net-edge" style="--i:${i}" pathLength="1" d="M${x1} ${y1}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2} ${y2}"/>`;
  }).join('');
  const nodes = Object.keys(JAPAN_CITIES).map((k, i) => {
    const [x, y] = c(k);
    return `<g class="net-node" style="--i:${i}" transform="translate(${x} ${y})"><circle r="9" class="halo"/><circle r="4.2"/></g>`;
  }).join('');
  const rings = RINGED.map((k, i) => {
    const [x, y] = c(k);
    return `<circle class="net-ring" style="--i:${i}" cx="${x}" cy="${y}" r="${46 + (i % 2) * 14}"/>`;
  }).join('');
  let graticule = '';
  for (let x = 0; x <= W; x += 100) graticule += `<path d="M${x} 0V${H}"/>`;
  for (let y = 0; y <= H; y += 100) graticule += `<path d="M0 ${y}H${W}"/>`;
  return `<svg class="japan" viewBox="-40 -40 ${W + 80} ${H + 80}" aria-hidden="true" focusable="false">
<defs>
<filter id="${id}-paper" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .42  0 0 0 0 .28  0 0 0 .18 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="multiply"/></filter>
<filter id="${id}-lift" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#6a4a2a" flood-opacity=".22"/></filter>
<linearGradient id="${id}-land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6ead2"/><stop offset="1" stop-color="#e9d6b4"/></linearGradient>
</defs>
<g class="graticule" stroke="#b59e80" stroke-width=".8" opacity=".28">${graticule}</g>
<g filter="url(#${id}-lift)"><path class="land" d="${JAPAN_PATH}" fill="url(#${id}-land)" stroke="#8a6a4a" stroke-width="1.6" stroke-linejoin="round" filter="url(#${id}-paper)"/></g>
<path d="${JAPAN_PATH}" fill="none" stroke="#a7865f" stroke-width=".7" stroke-dasharray="2 5" transform="translate(5 5)" opacity=".5"/>
<g class="net-rings" fill="none" stroke="#8a6a4a" stroke-width="1.1">${rings}</g>
<g class="net-edges" fill="none" stroke="#d8402c" stroke-width="2.6" stroke-linecap="round">${edges}</g>
<g class="net-nodes" fill="#d8402c">${nodes}</g>
<g transform="translate(${W - 150} ${H - 210}) scale(1.6)">${compass(`${id}-c`).replace('<svg class="compass" viewBox="0 0 80 80" aria-hidden="true" focusable="false">', '<g class="compass">').replace(/<\/svg>$/, '</g>')}</g>
</svg>`;
}
