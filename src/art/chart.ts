/** The week's energy chart (sunseto-energy-chart): pure geometry + SVG layers for the CSS 3D tray. */

export const CHART_BOX = { w: 360, h: 240, x0: 22, x1: 334, y0: 18, y1: 196, max: 24 } as const;

const X = (day: number) => CHART_BOX.x0 + (day / 6) * (CHART_BOX.x1 - CHART_BOX.x0);
const Y = (v: number) => CHART_BOX.y1 - (v / CHART_BOX.max) * (CHART_BOX.y1 - CHART_BOX.y0);

/** solar output through the week, Sun..Sat (Wed = 11.9 kWh, read off the recording's chip) */
export const SOLAR: [number, number][] = [
  [0, 9.6], [0.5, 7.2], [1, 4.9], [1.5, 6.4], [2, 8.3], [2.5, 9.9], [3, 11.9], [3.5, 13.6], [4, 15.4], [4.5, 18.2], [5, 20.6],
];
export const FORECAST: [number, number][] = [[4, 16.2], [4.5, 19.4], [5, 21.6], [5.5, 18.6], [6, 12.6]];

/** Catmull-Rom through points, as a cubic Bézier path */
export function smoothPath(pts: [number, number][]) {
  const P = pts.map(([d, v]) => [X(d), Y(v)] as [number, number]);
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] ?? P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

function wave(base: number, amp: number, cycles: number, phase: number, sharp = 0) {
  let d = '';
  const n = 160;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let s = Math.sin(t * cycles * Math.PI * 2 + phase);
    if (sharp) s = Math.sign(s) * Math.pow(Math.abs(s), 1 - sharp);
    d += `${i ? 'L' : 'M'}${(CHART_BOX.x0 + t * (CHART_BOX.x1 - CHART_BOX.x0)).toFixed(1)} ${Y(base + amp * s).toFixed(1)}`;
  }
  return d;
}

export function chartLayers(id: string) {
  const B = CHART_BOX;
  const solar = smoothPath(SOLAR);
  const area = `${smoothPath(SOLAR.slice(4))}L${X(5).toFixed(1)} ${B.y1}L${X(2).toFixed(1)} ${B.y1}Z`;
  let grid = '';
  for (let i = 0; i <= 6; i++) grid += `<path d="M${X(i).toFixed(1)} ${B.y0}V${B.y1}"/>`;
  for (let v = 0; v <= 24; v += 4) grid += `<path d="M${B.x0} ${Y(v).toFixed(1)}H${B.x1}"/>`;
  let fine = '';
  for (let i = 0; i <= 24; i++) fine += `<path d="M${(B.x0 + (i / 24) * (B.x1 - B.x0)).toFixed(1)} ${B.y0}V${B.y1}"/>`;
  const now = X(3);
  return {
    grid: `<svg viewBox="0 0 ${B.w} ${B.h}" aria-hidden="true"><g stroke="#c9b79c" stroke-width=".35" opacity=".5">${fine}</g><g stroke="#b59e80" stroke-width=".6">${grid}</g></svg>`,
    area: `<svg viewBox="0 0 ${B.w} ${B.h}" aria-hidden="true"><defs><linearGradient id="${id}-ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08a54" stop-opacity=".5"/><stop offset="1" stop-color="#f6c39a" stop-opacity=".12"/></linearGradient>
<clipPath id="${id}-clip"><rect class="chart-clip" x="0" y="0" width="${B.w}" height="${B.h}"/></clipPath></defs><g clip-path="url(#${id}-clip)"><path d="${area}" fill="url(#${id}-ar)"/></g></svg>`,
    lines: `<svg viewBox="0 0 ${B.w} ${B.h}" aria-hidden="true"><defs><clipPath id="${id}-clip2"><rect class="chart-clip" x="0" y="0" width="${B.w}" height="${B.h}"/></clipPath></defs>
<g clip-path="url(#${id}-clip2)"><path class="c-forecast" d="${smoothPath(FORECAST)}" fill="none" stroke="#f0a77a" stroke-width="1.6" stroke-dasharray="4 4"/>
<path class="c-home" d="${wave(2.6, 0.9, 7, 1.2, 0.5)}" fill="none" stroke="#6b4a2e" stroke-width="1" opacity=".6"/>
<path class="c-batt" d="${wave(7.6, 2.4, 7, -0.6)}" fill="none" stroke="#3f62c8" stroke-width="1.6"/>
<path class="c-solar" d="${solar}" fill="none" stroke="#d8402c" stroke-width="2.4" stroke-linecap="round"/></g></svg>`,
    top: `<svg viewBox="0 0 ${B.w} ${B.h}" aria-hidden="true"><path class="c-now" d="M${now.toFixed(1)} ${B.y0}V${B.y1}" stroke="#3b2414" stroke-width=".8"/><circle class="c-dot" cx="${now.toFixed(1)}" cy="${Y(11.9).toFixed(1)}" r="3.4" fill="#d8402c" stroke="#fff7e9" stroke-width="1.5"/></svg>`,
    nowX: now / B.w,
    nowY: Y(11.9) / B.h,
  };
}
