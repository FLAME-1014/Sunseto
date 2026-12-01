/**
 * Hand-built SVG artwork for the page: logo, seal, panel, ornaments, stamps.
 * Every function returns markup only (no DOM), so the page can be rendered at build time.
 * Pass a unique `id` when the same drawing appears more than once on a page.
 */

const r1 = (n: number) => Math.round(n * 10) / 10;

/** deterministic pseudo random, so build output is stable */
export function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/** sun setting over three waves */
export function logoMark(id: string, opts: { sea?: string; light?: boolean } = {}) {
  const sea = opts.sea ?? (opts.light ? '#fff7ea' : '#2a1d52');
  return `<svg class="mark" viewBox="0 0 44 32" aria-hidden="true" focusable="false">
<defs><linearGradient id="${id}-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb661"/><stop offset=".6" stop-color="#f2713a"/><stop offset="1" stop-color="#e5482f"/></linearGradient></defs>
<path d="M11.6 18.7a10.4 10.4 0 0 1 20.8 0z" fill="url(#${id}-sun)"/>
<g fill="none" stroke="${sea}" stroke-linecap="round"><path d="M3.2 20.7c3.1-1.6 6.3-1.6 9.4 0s6.3 1.6 9.4 0 6.3-1.6 9.4 0 6.3 1.6 9.4 0" stroke-width="2.2"/><path d="M8.6 26.2c2.4-1.3 4.9-1.3 7.4 0s4.9 1.3 7.4 0 4.9-1.3 7.4 0 3.8 1 5.2.4" stroke-width="2"/><path d="M14 30c2.7-1.2 5.3-1.2 8 0s5.3 1.2 8 0" stroke-width="1.8"/></g>
</svg>`;
}

/** red hanko seal with a single character */
export function seal(char: string, cls = 'seal') {
  return `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
<rect x="3" y="3" width="34" height="34" rx="4" fill="none" stroke="#d8402c" stroke-width="2.6" transform="rotate(-3 20 20)"/>
<text x="20" y="28.5" text-anchor="middle" font-family="'Shippori Mincho', serif" font-weight="500" font-size="24" fill="#d8402c" transform="rotate(-3 20 20)">${char}</text>
</svg>`;
}

/** a monocrystalline solar panel, cells with chamfered corners */
export function solarPanel(id: string, cols = 6, rows = 8) {
  const W = 240, H = 300, pad = 12, gap = 3.2;
  const cw = (W - pad * 2 - gap * (cols - 1)) / cols;
  const ch = (H - pad * 2 - gap * (rows - 1)) / rows;
  const c = Math.min(cw, ch) * 0.16;
  let cells = '';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const X = pad + x * (cw + gap), Y = pad + y * (ch + gap);
      cells += `<path d="M${r1(X + c)} ${r1(Y)}H${r1(X + cw - c)}L${r1(X + cw)} ${r1(Y + c)}V${r1(Y + ch - c)}L${r1(X + cw - c)} ${r1(Y + ch)}H${r1(X + c)}L${r1(X)} ${r1(Y + ch - c)}V${r1(Y + c)}Z"/>`;
    }
  }
  let bus = '';
  for (let x = 0; x < cols; x++) {
    const X = pad + x * (cw + gap) + cw / 2;
    bus += `<path d="M${r1(X - cw * 0.22)} ${pad}V${H - pad}M${r1(X + cw * 0.22)} ${pad}V${H - pad}"/>`;
  }
  return `<svg class="panel-art" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
<defs>
<linearGradient id="${id}-fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4efe6"/><stop offset=".45" stop-color="#c9c3bb"/><stop offset="1" stop-color="#e9e3da"/></linearGradient>
<linearGradient id="${id}-cell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3441"/><stop offset=".5" stop-color="#1f1a26"/><stop offset="1" stop-color="#2c2533"/></linearGradient>
<linearGradient id="${id}-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#ffd9c4" stop-opacity=".16"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="3" fill="url(#${id}-fr)" stroke="#a39c93" stroke-width="1"/>
<rect x="${pad - 4}" y="${pad - 4}" width="${W - pad * 2 + 8}" height="${H - pad * 2 + 8}" fill="#f6f2ea"/>
<g fill="url(#${id}-cell)">${cells}</g>
<g stroke="#5b5463" stroke-width=".5" opacity=".55">${bus}</g>
<rect class="panel-sheen" x="${pad}" y="${pad}" width="${W - pad * 2}" height="${H - pad * 2}" fill="url(#${id}-sheen)"/>
</svg>`;
}

/** five-petal sakura flower centred on 0,0 */
function flower(x: number, y: number, s: number, rot: number, id: string) {
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${s})"><use href="#${id}-fl"/></g>`;
}

export function sakuraBranch(id: string) {
  const petal = 'M0 0C-7-6-9-17-4-24c2 2 3 3 4 1 1 2 2 1 4-1 5 7 3 18-4 24z';
  let petals = '';
  for (let i = 0; i < 5; i++) petals += `<path d="${petal}" transform="rotate(${i * 72})" fill="url(#${id}-pe)" stroke="#e8a3b6" stroke-width=".6"/>`;
  const stamens = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const x = Math.cos(a) * 7, y = Math.sin(a) * 7;
    return `<path d="M0 0L${r1(x)} ${r1(y)}" stroke="#c2577a" stroke-width=".7"/><circle cx="${r1(x)}" cy="${r1(y)}" r="1.1" fill="#f4c35a"/>`;
  }).join('');
  const flowers = [
    [252, 64, 1.05, 10], [300, 36, 0.86, -20], [214, 112, 0.95, 40], [172, 150, 0.8, -8],
    [282, 104, 0.74, 60], [140, 198, 0.72, 30], [236, 34, 0.62, 80],
  ].map(([x, y, s, r]) => flower(x, y, s, r, id)).join('');
  const buds = [[318, 74], [196, 82], [116, 222], [268, 140]].map(([x, y], i) =>
    `<g transform="translate(${x} ${y}) rotate(${i * 50 - 30})"><path d="M0 0c-4-5-4-12 0-16 4 4 4 11 0 16z" fill="#e889a5"/><path d="M0 2c-3-2-5-4-5-7M0 2c3-2 5-4 5-7" stroke="#7a4a3a" stroke-width="1.2" fill="none"/></g>`).join('');
  return `<svg class="orn-art" viewBox="0 0 360 280" aria-hidden="true" focusable="false">
<defs>
<radialGradient id="${id}-pe" cx=".5" cy=".9" r=".9"><stop offset="0" stop-color="#d9658a"/><stop offset=".35" stop-color="#f2a7bd"/><stop offset="1" stop-color="#fff0f4"/></radialGradient>
<linearGradient id="${id}-br" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3d241c"/><stop offset="1" stop-color="#6b4030"/></linearGradient>
<g id="${id}-fl">${petals}${stamens}<circle r="3" fill="#b8436a"/></g>
<filter id="${id}-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#5a2a2a" flood-opacity=".18"/></filter>
</defs>
<g filter="url(#${id}-sh)">
<path d="M40 262C90 222 130 186 170 150S240 84 300 34" fill="none" stroke="url(#${id}-br)" stroke-width="9" stroke-linecap="round"/>
<path d="M170 150c22 6 48 2 66 -12M226 94c14-14 34-22 58-20M120 200c-10-16-10-34 0-50M290 46c14 4 26 14 30 28" fill="none" stroke="url(#${id}-br)" stroke-width="4" stroke-linecap="round"/>
${buds}${flowers}
</g>
</svg>`;
}

export function crane(id: string) {
  return `<svg class="orn-art" viewBox="0 0 220 170" aria-hidden="true" focusable="false">
<defs><filter id="${id}-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#6a4a20" flood-opacity=".22"/></filter>
<linearGradient id="${id}-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf0d6"/><stop offset="1" stop-color="#e7cf9c"/></linearGradient>
<linearGradient id="${id}-b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2c48a"/><stop offset="1" stop-color="#c79c5a"/></linearGradient></defs>
<g filter="url(#${id}-sh)" stroke="#b08850" stroke-width=".6" stroke-linejoin="round">
<path d="M104 112L60 20l58 74z" fill="url(#${id}-a)"/>
<path d="M118 94L60 20l34 88z" fill="url(#${id}-b)"/>
<path d="M104 112L176 6l-46 98z" fill="#f4e3bd"/>
<path d="M130 104L176 6l-28 104z" fill="url(#${id}-b)"/>
<path d="M40 70l58 52-18 6z" fill="url(#${id}-b)"/>
<path d="M40 70l16 4 42 48z" fill="#f1dcb0"/>
<path d="M28 58l12 12 6 2z" fill="#d6b57a"/>
<path d="M98 122l58 0 40-40-46 52z" fill="url(#${id}-a)"/>
<path d="M150 134l46-52-12 40z" fill="#d8b77c"/>
<path d="M80 128l18-6 52 12-30 18z" fill="#e4c992"/>
</g>
<g stroke="#c9a368" stroke-width=".5" opacity=".6" fill="none"><path d="M70 40l36 64M84 36l24 60M150 30l-26 72M162 26l-20 76"/></g>
</svg>`;
}

export function lantern(id: string) {
  let ribs = '';
  for (let i = 1; i < 9; i++) {
    const y = 26 + i * 9.4;
    const w = 34 * Math.sin((i / 9) * Math.PI) + 6;
    ribs += `<path d="M${r1(50 - w)} ${r1(y)}Q50 ${r1(y + 3)} ${r1(50 + w)} ${r1(y)}"/>`;
  }
  return `<svg class="orn-art" viewBox="0 0 100 150" aria-hidden="true" focusable="false">
<defs><radialGradient id="${id}-g" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#fff6d8"/><stop offset=".55" stop-color="#ffd58a"/><stop offset="1" stop-color="#e08a3c"/></radialGradient>
<radialGradient id="${id}-h" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffc870" stop-opacity=".55"/><stop offset="1" stop-color="#ffc870" stop-opacity="0"/></radialGradient></defs>
<circle cx="50" cy="74" r="50" fill="url(#${id}-h)"/>
<path d="M50 8v12" stroke="#2a1d18" stroke-width="2"/><circle cx="50" cy="7" r="4" fill="none" stroke="#2a1d18" stroke-width="2"/>
<rect x="33" y="20" width="34" height="9" rx="2" fill="#2a1d18"/>
<ellipse cx="50" cy="74" rx="40" ry="47" fill="url(#${id}-g)"/>
<g fill="none" stroke="#b5642a" stroke-width="1" opacity=".55">${ribs}</g>
<rect x="33" y="118" width="34" height="9" rx="2" fill="#2a1d18"/>
<path d="M44 127v10M50 127v14M56 127v10" stroke="#a8402c" stroke-width="1.6"/>
</svg>`;
}

export function fan(id: string) {
  const cx = 110, cy = 128, R = 104, r = 34;
  const a0 = (200 * Math.PI) / 180, a1 = (340 * Math.PI) / 180;
  const pt = (rad: number, a: number) => `${r1(cx + Math.cos(a) * rad)} ${r1(cy + Math.sin(a) * rad)}`;
  const leaf = `M${pt(r, a0)}L${pt(R, a0)}A${R} ${R} 0 0 1 ${pt(R, a1)}L${pt(r, a1)}A${r} ${r} 0 0 0 ${pt(r, a0)}Z`;
  let ribs = '';
  for (let i = 0; i <= 14; i++) {
    const a = a0 + ((a1 - a0) * i) / 14;
    ribs += `<path d="M${cx} ${cy}L${pt(R + 2, a)}"/>`;
  }
  let folds = '';
  for (let i = 1; i < 14; i++) {
    const a = a0 + ((a1 - a0) * i) / 14;
    folds += `<path d="M${pt(r, a)}L${pt(R, a)}"/>`;
  }
  return `<svg class="orn-art" viewBox="0 0 220 150" aria-hidden="true" focusable="false">
<defs>
<pattern id="${id}-sg" width="16" height="8" patternUnits="userSpaceOnUse"><rect width="16" height="8" fill="#22306a"/>
<g fill="none" stroke="#d9b56a" stroke-width=".9"><path d="M0 8a8 8 0 0 1 16 0M3 8a5 5 0 0 1 10 0M6 8a2 2 0 0 1 4 0"/><path d="M-8 4a8 8 0 0 1 16 0M8 4a8 8 0 0 1 16 0" opacity=".9"/></g></pattern>
<filter id="${id}-sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="7" flood-color="#1a1430" flood-opacity=".28"/></filter>
</defs>
<g filter="url(#${id}-sh)">
<g stroke="#3b2618" stroke-width="3" stroke-linecap="round">${ribs}</g>
<path d="${leaf}" fill="url(#${id}-sg)" stroke="#c9a253" stroke-width="2"/>
<g stroke="#0e1636" stroke-width=".8" opacity=".55">${folds}</g>
<circle cx="${cx}" cy="${cy}" r="5" fill="#c9a253" stroke="#3b2618" stroke-width="1.5"/>
</g>
</svg>`;
}

export function appIcon(id: string) {
  return `<svg class="orn-art" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
<defs><linearGradient id="${id}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d4c9a"/><stop offset=".55" stop-color="#e36d7a"/><stop offset="1" stop-color="#f6a15a"/></linearGradient>
<filter id="${id}-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#4a2a50" flood-opacity=".3"/></filter></defs>
<g filter="url(#${id}-sh)"><rect x="8" y="8" width="84" height="84" rx="22" fill="url(#${id}-bg)"/>
<path d="M30 56a20 20 0 0 1 40 0z" fill="#ffe2a8"/>
<g fill="none" stroke="#fff6ea" stroke-width="3.6" stroke-linecap="round"><path d="M20 60c5-3 10-3 15 0s10 3 15 0 10-3 15 0 10 3 15 0"/><path d="M28 70c4-2.4 8-2.4 12 0s8 2.4 12 0 8-2.4 12 0"/></g></g>
</svg>`;
}

export function moonIcon() {
  return `<svg class="moon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M10.8 1.6A6.6 6.6 0 1 0 14.4 11 5.4 5.4 0 0 1 10.8 1.6z" fill="currentColor"/></svg>`;
}

/** little engraved scene for each postage stamp */
export function stamp(kind: 'kyoto' | 'chiba' | 'onomichi', ink: string, id: string) {
  let art = '';
  if (kind === 'kyoto') {
    let tiers = '';
    for (let i = 0; i < 5; i++) {
      const y = 46 - i * 8, w = 16 - i * 2;
      tiers += `<path d="M${30 - w} ${y}Q30 ${y - 3} ${30 + w} ${y}L${30 + w - 3} ${y - 3}H${30 - w + 3}Z"/><rect x="${30 - w / 2.6}" y="${y - 7}" width="${(w / 2.6) * 2}" height="4"/>`;
    }
    art = `<g fill="${ink}">${tiers}<rect x="29.3" y="2" width="1.4" height="8"/></g><path d="M0 52H60" stroke="${ink}" stroke-width="1.5"/>`;
  } else if (kind === 'chiba') {
    art = `<g fill="none" stroke="${ink}" stroke-width="1.3"><path d="M0 40c6-4 12-4 18 0s12 4 18 0 12-4 18 0 6 2 8 1"/><path d="M0 47c6-4 12-4 18 0s12 4 18 0 12-4 18 0"/></g>
<path d="M38 36V14h6v22z" fill="${ink}"/><path d="M36 14h10l-5-6z" fill="${ink}"/><path d="M44 16l14-5M44 18l14 2" stroke="${ink}" stroke-width=".8"/>`;
  } else {
    art = `<circle cx="44" cy="16" r="7" fill="${ink}"/><path d="M0 38c10-14 20-18 30-10s18 4 30-6V54H0z" fill="${ink}" opacity=".55"/>
<path d="M2 44h56M8 44c6-8 14-8 20 0M32 44c6-8 14-8 20 0" fill="none" stroke="${ink}" stroke-width="1.4"/>`;
  }
  return `<svg class="stamp-art" viewBox="0 0 60 54" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf6ec"/><stop offset="1" stop-color="#efe4d2"/></linearGradient></defs><rect width="60" height="54" fill="url(#${id})"/>${art}</svg>`;
}

export function postmark(town: string, date: string, time: string, id: string, ink: string) {
  const waves = Array.from({ length: 4 }, (_, i) => `<path d="M66 ${22 + i * 8}c8-5 16-5 24 0s16 5 24 0 16-5 24 0"/>`).join('');
  return `<svg class="postmark" viewBox="0 0 150 76" aria-hidden="true" focusable="false">
<defs><path id="${id}-arc" d="M12 38a26 26 0 0 1 52 0"/></defs>
<g fill="none" stroke="${ink}" stroke-width="1.2" opacity=".72"><circle cx="38" cy="38" r="30"/><circle cx="38" cy="38" r="21"/>${waves}</g>
<g fill="${ink}" opacity=".78" font-family="'JetBrains Mono', monospace"><text font-size="7.4" letter-spacing="1.2"><textPath href="#${id}-arc" startOffset="50%" text-anchor="middle">${town}</textPath></text>
<text x="38" y="40" text-anchor="middle" font-size="9.5">${date}</text><text x="38" y="51" text-anchor="middle" font-size="6.6">${time}</text></g>
</svg>`;
}

export function compass(id: string) {
  return `<svg class="compass" viewBox="0 0 80 80" aria-hidden="true" focusable="false"><defs><radialGradient id="${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#efe2c8"/><stop offset="1" stop-color="#efe2c8" stop-opacity="0"/></radialGradient></defs>
<circle cx="40" cy="40" r="38" fill="url(#${id})"/><g fill="none" stroke="#8a6a4a" stroke-width=".8"><circle cx="40" cy="40" r="22"/><circle cx="40" cy="40" r="17"/></g>
<path d="M40 10l4 26 26 4-26 4-4 26-4-26-26-4 26-4z" fill="#f7efe0" stroke="#7a5a3c" stroke-width=".9"/><path d="M40 10l4 26h-8z" fill="#c8452c"/><circle cx="40" cy="40" r="2.2" fill="#7a5a3c"/></svg>`;
}

/** footer silhouettes: Mt Fuji, a torii standing in the sea, a pine on a rock */
export function fuji() {
  return `<svg class="fuji" viewBox="0 0 600 140" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="fj" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a7a" stop-opacity=".75"/><stop offset="1" stop-color="#c77a6a" stop-opacity=".25"/></linearGradient></defs>
<path d="M0 140C120 120 200 70 262 22c10-8 22-12 38-12s28 4 38 12c62 48 142 98 262 118z" fill="url(#fj)"/><path d="M262 22c10-8 22-12 38-12s28 4 38 12l-14 10-10-6-14 9-12-8-12 7z" fill="#f3d6d0" opacity=".45"/></svg>`;
}

export function torii(cls = "torii") {
  return `<svg class="${cls}" viewBox="0 0 240 230" aria-hidden="true" focusable="false"><g fill="#1c1018">
<path d="M0 20C60 30 180 30 240 20l-4 14C180 42 60 42 4 34z"/><rect x="18" y="52" width="204" height="12"/><rect x="113" y="34" width="14" height="20"/>
<path d="M52 36h16l6 194h-28z"/><path d="M172 36h16l6 194h-28z" transform="translate(-4 0)"/>
<rect x="40" y="200" width="40" height="6"/><rect x="160" y="200" width="40" height="6"/></g></svg>`;
}

export function pine() {
  const rnd = seeded(7);
  let pads = '';
  const P = [[150, 70, 70, 20], [90, 96, 56, 16], [210, 60, 52, 15], [60, 128, 40, 12], [176, 104, 44, 13], [118, 46, 40, 12]];
  for (const [x, y, w, h] of P) {
    let d = `M${x - w} ${y}`;
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      d += `L${r1(x - w + 2 * w * t)} ${r1(y - h * Math.sin(Math.PI * t) - rnd() * 5)}`;
    }
    d += `Q${x} ${y + h * 0.5} ${x - w} ${y}Z`;
    pads += `<path d="${d}"/>`;
  }
  return `<svg class="pine" viewBox="0 0 280 260" aria-hidden="true" focusable="false"><g fill="#160c12">
<path d="M0 260V200c30-12 70-14 110-4s70 22 90 64z"/>
<path d="M96 206c10-40 6-70 30-104 16-22 34-30 60-38-22 14-36 26-44 44-12 26-8 62-18 98z"/>
<path d="M120 120c-20-6-40-6-60 8M140 92c20-14 46-22 70-30M110 150c-20 0-36-10-50-22" stroke="#160c12" stroke-width="6" fill="none" stroke-linecap="round"/>
${pads}</g></svg>`;
}

export function birds() {
  return `<svg class="birds" viewBox="0 0 200 80" aria-hidden="true" focusable="false"><g fill="none" stroke="#2a1820" stroke-width="2" stroke-linecap="round">
<path d="M20 40q8-8 14 0q6-8 14 0"/><path d="M120 18q6-6 11 0q5-6 11 0"/><path d="M160 54q5-5 9 0q4-5 9 0"/></g></svg>`;
}
