/**
 * Renders the whole page body from the content config. Runs at build time (vite plugin) so the
 * HTML, headings, navigation and forms are all in the first response and readable without scripts.
 */
import { assetSlots } from '../config/assets';
import { site as defaultSite } from '../config/site';
import type { LinkTarget, OrnamentName, Stat, Step } from '../config/types';
import { chartLayers } from '../art/chart';
import { japanMap } from '../art/map';
import {
  appIcon, birds, crane, fan, fuji, lantern, logoMark, moonIcon, pine, postmark, sakuraBranch, seal, solarPanel, stamp, torii,
} from '../art/svg';

type Site = typeof defaultSite;

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** every link on the page resolves here: in-page sections, or the consultation */
export function href(t: LinkTarget) {
  return 'section' in t ? `#${t.section}` : '#cta';
}
const linkAttrs = (t: LinkTarget) => `href="${href(t)}"${'consultation' in t ? ' data-consult' : ''}`;

const lines = (parts: readonly string[], cls = 'line') =>
  parts.map((p) => `<span class="${cls}"><span>${esc(p)}</span></span>`).join('');

const ornament = (name: OrnamentName, id: string) =>
  ({ sakura: sakuraBranch, crane, lantern, fan, appicon: appIcon })[name](id);

function stat(s: Stat, cls: string) {
  return `<div class="cell note ${cls}"><p class="eyebrow mono">${esc(s.label)}</p>
<p class="stat"><span class="num">${esc(s.value)}</span>${s.unit ? `<span class="unit">${esc(s.unit)}</span>` : ''}</p>
<p class="small">${esc(s.note)}</p></div>`;
}

function stepCopy(s: Step, extra = '') {
  return `<div class="txt"><p class="eyebrow mono">${esc(s.eyebrow)}</p><h3>${esc(s.title)}${extra}</h3>
<p class="sub mono">${esc(s.subtitle)}</p><p class="small">${esc(s.body)}</p>
${s.cta ? `<a class="btn" ${linkAttrs(s.cta.target)}><span>${esc(s.cta.label)}</span></a>` : ''}</div>`;
}

/** a WebGL/canvas view; the poster gradient shows until (or instead of) the live drawing */
function view(kind: string, slot: keyof typeof assetSlots, extraAttrs = '', alt?: string) {
  const a = alt ?? assetSlots[slot].alt;
  const label = a ? ` role="img" aria-label="${esc(a)}"` : ' aria-hidden="true"';
  return `<div class="view" data-view="${kind}" data-slot="${slot}"${label}${extraAttrs}><canvas></canvas></div>`;
}

function roofForm(S: Site, id: string, cls = '') {
  return `<form class="roof-form ${cls}" data-roof-form novalidate>
<label class="sr-only" for="${id}">${esc(S.hero.addressPlaceholder)}</label>
<input id="${id}" name="address" type="text" inputmode="text" autocomplete="street-address" placeholder="${esc(S.hero.addressPlaceholder)}" aria-describedby="${id}-err" required>
<button type="submit">${esc(S.cta)}</button>
<p class="form-error" id="${id}-err" aria-live="polite"></p>
</form>`;
}

function header(S: Site) {
  const links = S.nav.map((n) => `<li><a ${linkAttrs(n.target)}>${esc(n.label)}</a></li>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header" id="header">
<div class="nav-pill">
<a class="logo" href="#hero" aria-label="${esc(S.brand.name)}, back to the top">${logoMark('nav-mark')}<span class="word">${esc(S.brand.wordmark)}</span>${seal(S.brand.seal, 'seal nav-seal')}</a>
<nav aria-label="Primary" class="primary"><ul>${links}</ul></nav>
<a class="nav-cta" href="#cta" data-consult><span>${esc(S.cta)}</span></a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu"><span class="sr-only">Menu</span><i></i><i></i><i></i></button>
</div>
<div class="mobile-menu" id="mobile-menu" hidden><nav aria-label="Mobile"><ul>${links}</ul></nav><a class="btn" href="#cta" data-consult><span>${esc(S.cta)}</span></a></div>
</header>`;
}

function hero(S: Site) {
  const H = S.hero;
  return `<section id="hero" data-nav="light" aria-labelledby="hero-title">
<div class="hero-bg">${view('hero', 'sunseto-hero-home')}</div>
<div class="hero-shade" aria-hidden="true"></div>
<div class="grid-lines" aria-hidden="true"><i class="h a"></i><i class="h b"></i><i class="v a"></i><i class="v b"></i></div>
<div class="hero-rect" aria-hidden="true">${solarPanel('hero-panel')}</div>
<p class="hero-info i1">${esc(H.info.roofToday.label)}<b>${esc(H.info.roofToday.value)}</b></p>
<p class="hero-info i2">${esc(H.info.savedTonight.label)}<span class="bar" aria-hidden="true"><i></i><i></i><i></i></span></p>
<p class="hero-info i3"><span>${moonIcon()}${esc(H.info.sunset.label)}</span><b>${esc(H.info.sunset.value)}</b></p>
<div class="hero-copy">
<p class="eyebrow mono">${esc(H.eyebrow)}</p>
<h1 id="hero-title" data-reveal>${lines(H.title)}</h1>
<p class="lede" data-reveal>${lines(H.lede)}</p>
${roofForm(S, 'hero-address', 'on-dark')}
</div>
</section>`;
}

function usp(S: Site) {
  const rows = S.usp.map((r, i) => {
    const [cc, mc, oc] = r.layout;
    const media =
      r.media === 'sunseto-phone'
        ? `<div class="pocket" data-slot="sunseto-phone" role="img" aria-label="${esc(assetSlots['sunseto-phone'].alt)}"><div class="bokeh"></div>${pocketPhone(S)}</div>`
        : view(r.media === 'sunseto-battery' ? 'battery-wall' : 'home-dusk', r.media);
    return `<div class="usp-row" data-row="${i}">
<div class="cell copy c${cc}"><p class="eyebrow mono">${esc(r.eyebrow)}</p><h2 data-scramble>${esc(r.title[0])}<br>${esc(r.title[1])}</h2></div>
<div class="cell media c${mc}" data-parallax="${i % 2 ? -1 : 1}">${media}</div>
<div class="cell orn c${oc}" aria-hidden="true">${r.ornaments.map((o, k) => `<div class="orn-${o}" data-float="${k ? 0.7 : 1.2}">${ornament(o, `usp${i}-${o}`)}</div>`).join('')}</div>
</div>`;
  }).join('');
  return `<section id="usp" class="grid-sec" data-nav="light" aria-label="Homes"><div class="vlines" aria-hidden="true"><i></i><i></i></div>${rows}</section>`;
}

function pocketPhone(S: Site) {
  const I = S.hero.info;
  return `<div class="phone pocket-phone" aria-hidden="true"><div class="phone-screen">
<div class="status"><span>${esc(S.hiw.phone.time)}</span><span class="dots"><i></i><i></i><i></i></span></div>
<div class="app">
<div class="app-head">${logoMark('pk-mark', { light: true })}<span>${esc(S.brand.wordmark)}</span></div>
<div class="app-card"><small>${esc(I.roofToday.label)}</small><b>${esc(I.roofToday.value)}</b><div class="spark"><i style="--h:.3"></i><i style="--h:.5"></i><i style="--h:.8"></i><i style="--h:1"></i><i style="--h:.85"></i><i style="--h:.6"></i><i style="--h:.35"></i></div></div>
<div class="app-card"><small>${esc(I.savedTonight.label)}</small><span class="bar"><i></i><i></i><i></i></span></div>
<div class="app-card row"><small>${moonIcon()}${esc(I.sunset.label)}</small><b>${esc(I.sunset.value)}</b></div>
</div></div></div>`;
}

function hiw(S: Site) {
  const W = S.hiw;
  const [plansFrom, kyoto, upfront] = W.step1Stats;
  const [shiga, drop, evening] = W.step3Stats;
  const ch = chartLayers('chart');
  const C = W.chart;
  return `<section id="hiw" aria-labelledby="hiw-title">
<div class="hiw-intro" data-nav="dark">
${view('etch-sunrise', 'sunseto-etching', '', '')}
<div class="copy"><p class="eyebrow mono">${esc(W.intro.eyebrow)}</p><h2 id="hiw-title" data-reveal>${lines(W.intro.title)}</h2>
<p data-reveal-fade>${esc(W.intro.body)}</p><a class="btn light" href="#cta" data-consult><span>${esc(S.cta)}</span></a></div>
</div>
<ol class="hiw-list">
<li class="hiw-grid step1" data-nav="light" aria-label="${esc(W.step1.eyebrow)}">
${stat(plansFrom, 'r1 c1')}${stat(kyoto, 'r1 c2')}
<div class="cell media r1 c3" data-parallax="1">${view('aerial', 'sunseto-roof-panels')}</div>
<div class="cell phone-cell r2 c2">
<div class="s1-orn" aria-hidden="true"><div class="o-icon" data-float="1.2">${appIcon('s1-icon')}</div><div class="o-sakura" data-float="-.6">${sakuraBranch('s1-sakura')}</div><div class="o-lantern" data-float=".8">${lantern('s1-lantern')}</div></div>
<div class="phone plan-phone" aria-hidden="true"><div class="phone-screen">${view('sea-phone', 'sunseto-sunset-sea', '', '')}
<div class="status"><span>${esc(W.phone.time)}</span><span class="dots"><i></i><i></i><i></i></span></div>
<div class="center">${logoMark('ph-mark', { light: true })}<p class="ttl">${esc(W.phone.title[0])}<br>${esc(W.phone.title[1])}</p></div>
<div class="toggle"><i class="knob"></i><span class="ta">${esc(W.phone.toggle[0])}</span><span class="tb">${esc(W.phone.toggle[1])}</span></div>
</div></div>
</div>
<div class="cell media r3 c1" data-parallax="-1">${view('battery-alley', 'sunseto-battery')}</div>
<div class="cell r3 c2 step-txt">${stepCopy(W.step1, seal('陽', 'seal step-seal'))}</div>
${stat(upfront, 'r3 c3')}
</li>
<li class="hiw-pin step2" aria-label="${esc(W.step2.eyebrow)}">
<article class="hiw-card" data-nav="dark">
<div class="iso-bg" aria-hidden="true"><div class="fuji-faint"></div><div class="fog f1"></div><div class="fog f2"></div><div class="fog f3"></div></div>
${view('iso', 'sunseto-install-iso')}
${stepCopy(W.step2)}
<div class="veil" aria-hidden="true"></div>
</article>
</li>
<li class="hiw-grid step3" data-nav="light" aria-label="${esc(W.step3.eyebrow)}">
<div class="cell media r1 c1" data-parallax="1">${view('farm-dusk', 'sunseto-hero-home', '', 'A farmhouse in Shiga at dusk, its windows lighting up one by one')}</div>
${stat(shiga, 'r1 c2')}${stat(drop, 'r1 c3')}
${stat(evening, 'r2 c1')}
<div class="cell chart-cell r2 c2">
<p class="tabs" aria-hidden="true"><span class="on">${esc(C.tabs[0])}</span><span>${esc(C.tabs[1])}</span></p>
<figure class="chart" data-slot="sunseto-energy-chart"><figcaption class="sr-only">${esc(assetSlots['sunseto-energy-chart'].alt)}</figcaption>
<div class="c3d" aria-hidden="true"><div class="stage">
<div class="tray"></div>
<div class="sheet under"></div>
<div class="sheet paper">${ch.grid}</div>
<div class="sheet vellum">
<div class="val"><b class="kwh" data-to="${C.chip.value}">${C.chip.value.toFixed(1)}</b><span>${esc(C.unit)}</span></div>
${seal('陽', 'seal chart-seal')}
<div class="legend"><span><i class="l-solar"></i>${esc(C.legend[0])}</span><span><i class="l-fore"></i>${esc(C.legend[1])}</span><span><i class="l-home"></i>${esc(C.legend[2])}</span><span><i class="l-batt"></i>${esc(C.legend[3])}</span></div>
<div class="yax">${C.axis.map((a) => `<span>${a}</span>`).join('')}</div>
${ch.area}
<div class="days">${C.days.map((d) => `<span${d === C.chip.day ? ' class="on"' : ''}>${esc(d)}</span>`).join('')}</div>
</div>
<div class="sheet lines">${ch.lines}</div>
<div class="sheet top">${ch.top}<div class="reading" style="left:${(ch.nowX * 100).toFixed(2)}%;top:${(ch.nowY * 100).toFixed(2)}%"><b>${C.chip.value.toFixed(1)}</b> ${esc(C.unit)} · ${esc(C.chip.day)}</div></div>
</div></div></figure>
</div>
<div class="cell r3 c2 step-txt">${stepCopy(W.step3)}</div>
<div class="cell media r3 c3" data-parallax="-1">${view('storm', 'sunseto-hero-home', '', 'The same house at night in a storm, its windows still lit while the street is dark')}</div>
</li>
</ol>
</section>`;
}

function why(S: Site) {
  const Y = S.why;
  return `<section id="why" aria-label="${esc(Y.calm.eyebrow)}">
<article class="why-item calm" data-nav="dark"><div class="frame">${view('etch-town', 'sunseto-etching', '', '')}<div class="shade"></div></div>
<div class="inner"><h2 class="eyebrow mono">${esc(Y.calm.eyebrow)}</h2><p class="big" data-reveal>${lines(Y.calm.lines)}</p></div></article>
<article class="why-item risks" data-nav="dark"><div class="frame">${view('etch-rain', 'sunseto-etching', '', '')}<div class="shade"></div></div>
<div class="inner"><h2 class="eyebrow mono">${esc(Y.risks.eyebrow)}</h2><ul class="risk-lines">${Y.risks.lines.map((l, i) => `<li data-drift="${i === 1 ? 1 : -1}">${esc(l)}</li>`).join('')}</ul></div></article>
<article class="why-item roofs" data-nav="dark"><div class="frame">${view('etch-aerial', 'sunseto-etching', '', '')}<div class="shade"></div></div>
<div class="inner"><h2 class="eyebrow mono">${esc(Y.roofs.eyebrow)}</h2><p class="big" data-reveal>${lines(Y.roofs.lines)}</p></div></article>
</section>`;
}

function network(S: Site) {
  const N = S.network;
  return `<section id="network" data-nav="light" aria-labelledby="net-title">
<div class="copy"><p class="eyebrow mono">${esc(N.eyebrow)}</p><h2 id="net-title" data-reveal>${lines(N.title)}</h2>
<p>${N.body.map(esc).join(' <br class="wide-br">')}</p><a class="btn" href="#cta" data-consult><span>${esc(S.cta)}</span></a></div>
<figure class="net-slot" data-slot="sunseto-network"><div class="map3d"><div class="map-plane">${japanMap('jp')}</div></div><figcaption class="sr-only">${esc(assetSlots['sunseto-network'].alt)}</figcaption></figure>
</section>`;
}

function letters(S: Site) {
  const L = S.letters;
  const cards = L.items.map((l, i) => {
    const zip = l.postcode.split('').map((ch) => (ch === '-' ? '<b></b>' : `<i>${ch}</i>`)).join('');
    return `<li><article class="hagaki" data-slot="sunseto-story-card" style="--rot:${l.tilt}deg;--card-ink:${l.ink}" data-depth="${[0.6, 1, 1.4][i]}">
<div class="hk-top" aria-hidden="true"><div class="hk-stamp">${stamp(l.stamp, l.ink, `st-${i}`)}<span class="band"><span>${esc(L.stampBand[0])}</span><span>${esc(L.stampBand[1])}</span></span></div>
<div class="hk-mark">${postmark(l.postmark[0], l.postmark[1], l.postmark[2], `pm-${i}`, l.ink)}</div>
<div class="hk-zip">${zip}</div></div>
<blockquote class="hk-quote"><p>${esc(l.quote)}</p></blockquote>
<div class="hk-from">${seal('陽', 'seal hk-seal')}<p><b>${esc(l.name)}</b><span class="mono">${esc(l.place)}</span></p></div>
<p class="hk-fact mono">${esc(l.fact)}</p>
</article></li>`;
  }).join('');
  return `<section id="letters" class="grid-sec" data-nav="light" aria-labelledby="lt-title"><div class="vlines" aria-hidden="true"><i></i><i></i></div>
<div class="lt-head"><p class="eyebrow mono">${esc(L.eyebrow)}</p><h2 id="lt-title" data-reveal>${lines(L.title)}</h2><p class="small">${esc(L.intro)}</p></div>
<ol class="lt-row">${cards}</ol>
</section>`;
}

function cta(S: Site) {
  const C = S.consultation;
  return `<section id="cta" data-nav="light" aria-labelledby="cta-title">
<div class="left">
<h2 id="cta-title" data-reveal>${lines(C.title)}</h2>
<div class="bottom">${logoMark('cta-mark', { sea: '#1d2859' })}
<div><h3 class="eyebrow mono">${esc(C.eyebrow)}</h3><p>${esc(C.body)}</p>
<a class="btn" href="#cta" data-consult><span>${esc(S.cta)}</span></a></div></div>
</div>
<div class="right">${view('etch-room', 'sunseto-consultation')}
<div class="cta-rect" aria-hidden="true">${solarPanel('cta-panel', 9, 4)}</div>
<div class="grid-lines" aria-hidden="true"><i class="h a"></i><i class="h b"></i><i class="v a"></i><i class="v b"></i></div>
</div>
</section>`;
}

function pricing(S: Site) {
  const P = S.pricing;
  const def = P.plans.find((p) => (p.sizes as readonly number[]).includes(P.defaultHousehold)) ?? P.plans[1];
  const night = P.night[P.defaultHousehold];
  const ticks = [1, 2, 3, 4, 5, 6].map((n) => `<span>${n === 6 ? '6+' : n}</span>`).join('');
  const tiers = P.plans.map((p) =>
    `<button type="button" data-plan="${p.id}" data-p="${p.sizes[0] === 1 ? 2 : p.sizes[0]}" aria-pressed="${p.id === def.id}"><b lang="ja">${p.kanji}</b><span>${esc(p.name)}</span><em class="mono">${esc(p.people)}</em></button>`).join('');
  const yen = (v: number) => v.toLocaleString('en-US');
  return `<section id="pricing" class="grid-sec" data-nav="light" aria-labelledby="pr-title"><div class="vlines" aria-hidden="true"><i></i><i></i></div>
<div class="pr-grid">
<div class="pr-intro"><p class="eyebrow mono">${esc(P.eyebrow)}</p><h2 id="pr-title" data-reveal>${lines(P.title)}</h2><p class="small">${esc(P.body)}</p>
<div class="pr-size"><div class="row"><label class="mono" for="pr-people">${esc(P.householdLabel)}</label><output id="pr-people-out" for="pr-people">${P.defaultHousehold} people</output></div>
<div class="pr-range"><input type="range" id="pr-people" min="1" max="6" step="1" value="${P.defaultHousehold}" aria-valuetext="${P.defaultHousehold} people"><div class="ticks" aria-hidden="true">${ticks}</div></div>
<div class="pr-tiers" role="group" aria-label="Plans">${tiers}</div></div></div>
<article class="pr-card" aria-labelledby="pr-name">
<div class="pr-sky">${view('sea-price', 'sunseto-sunset-sea', '', '')}<div class="pr-kanji" lang="ja" aria-hidden="true">${def.kanji}</div>
<p class="pr-until mono"><span>${esc(P.carriesLabel)}</span><b data-until>${esc(night.until)}</b></p></div>
<div class="pr-body" aria-live="polite">
<div class="pr-name"><b id="pr-name" data-name>${esc(def.name)}</b><span class="mono" data-for>${esc(def.people)}</span></div>
<p class="pr-price"><span class="yen">¥</span><b data-price>${yen(def.price)}</b><span class="per">${esc(P.perMonth)}</span></p>
<ul class="pr-list">
<li><span>${esc(P.rows.panels)}</span><b data-panels>${esc(def.panels)}</b></li>
<li><span>${esc(P.rows.battery)}</span><b data-battery>${esc(def.battery)}</b></li>
<li><span>${esc(P.rows.fitting)}</span><b>${esc(P.fixed.fitting)}</b></li>
<li><span>${esc(P.rows.monitoring)}</span><b>${esc(P.fixed.monitoring)}</b></li>
<li><span>${esc(P.rows.upfront)}</span><b>${esc(P.fixed.upfront)}</b></li>
</ul>
<a class="btn" href="#cta" data-consult><span>${esc(S.cta)}</span></a>
<p class="pr-note small">${esc(P.note)}</p>
</div></article>
</div></section>`;
}

function footer(S: Site) {
  const F = S.footer;
  const item = (l: { label: string; href?: string }, cls: string) =>
    l.href ? `<li><a class="${cls}" href="${esc(l.href)}">${esc(l.label)}</a></li>` : `<li><span class="${cls}">${esc(l.label)}</span></li>`;
  return `<footer id="footer" data-nav="light">
${view('sea-footer', 'sunseto-sunset-sea', '', '')}
<div class="f-art" aria-hidden="true">${fuji()}${torii()}${torii("torii refl")}${pine()}${birds()}</div>
<div class="scrim" aria-hidden="true"></div>
<div class="fcontent">
<div class="flogo">${logoMark('f-mark', { light: true })}<span class="word">${esc(S.brand.wordmark)}</span>${seal(S.brand.seal, 'seal f-seal')}</div>
<p class="greeting">${esc(F.greeting)}</p>
<ul class="flinks mono">${F.links.map((l) => item(l, 'br')).join('')}</ul>
<ul class="social mono">${F.social.map((l) => item(l, '')).join('')}</ul>
</div>
</footer>`;
}

function dialog(S: Site) {
  const F = S.consultation.form;
  const sizes = [1, 2, 3, 4, 5, 6].map((n) =>
    `<label class="chip"><input type="radio" name="household" value="${n}"${n === S.pricing.defaultHousehold ? ' checked' : ''}><span>${n === 6 ? '6+' : n}</span></label>`).join('');
  return `<dialog class="consult" id="consult" aria-labelledby="consult-title" data-slot="sunseto-consultation">
<div class="consult-art" aria-hidden="true"><div class="sun"></div></div>
<div class="consult-body">
<button class="x" type="button" data-close><span class="sr-only">${esc(F.close)}</span><i></i><i></i></button>
<form class="consult-form" method="dialog" novalidate data-state="idle">
<h2 id="consult-title">${esc(F.heading)}</h2>
<p class="small">${esc(S.consultation.body)}</p>
<div class="field"><label for="c-address">${esc(F.address)}</label><input id="c-address" name="address" type="text" autocomplete="street-address" required aria-describedby="c-address-err"><p class="form-error" id="c-address-err" aria-live="polite"></p></div>
<fieldset class="field"><legend>${esc(F.household)}</legend><div class="chips">${sizes}</div></fieldset>
<div class="field"><label for="c-email">${esc(F.email)}</label><input id="c-email" name="email" type="email" inputmode="email" autocomplete="email" required aria-describedby="c-email-err"><p class="form-error" id="c-email-err" aria-live="polite"></p></div>
<p class="estimate small" data-estimate aria-live="polite"></p>
<button class="btn submit" type="submit"><span data-label>${esc(F.submit)}</span></button>
${F.demoNotice ? `<p class="notice small">${esc(F.demoNotice)}</p>` : ''}
</form>
<div class="consult-done" hidden tabindex="-1">
<p class="eyebrow mono">${esc(F.success.heading)}</p><h2 data-done-title>${esc(F.heading)}</h2><p>${esc(F.success.body)}</p><p class="estimate small" data-done-estimate></p>
${F.demoNotice ? `<p class="notice small">${esc(F.demoNotice)}</p>` : ''}
<button class="btn" type="button" data-close><span>${esc(F.close)}</span></button>
</div>
</div>
</dialog>`;
}

export function renderPage(S: Site = defaultSite) {
  return `${header(S)}
<canvas class="petals" aria-hidden="true"></canvas>
<main id="main">
${hero(S)}
${usp(S)}
${hiw(S)}
${why(S)}
${network(S)}
${letters(S)}
${cta(S)}
${pricing(S)}
</main>
${footer(S)}
${dialog(S)}`;
}

export function renderHead(S: Site = defaultSite) {
  return `<title>${esc(S.brand.title)}</title>
<meta name="description" content="${esc(S.brand.description)}">
<meta property="og:title" content="${esc(S.brand.name)}">
<meta property="og:description" content="${esc(S.brand.description)}">
<meta property="og:type" content="website">`;
}
