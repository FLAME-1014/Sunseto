import { describe, expect, it } from 'vitest';
import { assetSlots } from '../src/config/assets';
import { site } from '../src/config/site';
import { renderHead, renderPage } from '../src/page/render';

const html = renderPage();
const all = (re: RegExp) => [...html.matchAll(re)];
const ids = all(/\sid="([^"]+)"/g).map((m) => m[1]);
/** opening tags of one element type, as attribute strings */
const tags = (name: string) => all(new RegExp(`<${name}\\b([^>]*)>`, 'g')).map((m) => m[1]);
const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

describe('page structure', () => {
  it('keeps the observed section order from hero to footer', () => {
    const order = ['hero', 'usp', 'hiw', 'why', 'network', 'letters', 'cta', 'pricing', 'footer'];
    const at = order.map((id) => html.indexOf(`id="${id}"`));
    for (const i of at) expect(i).toBeGreaterThan(-1);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  it('has one h1 and headings that never skip a level', () => {
    const levels = all(/<h([1-6])\b/g).map((m) => +m[1]);
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  });

  it('uses every id once', () => {
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('points every in-page link at a section that exists', () => {
    const targets = tags('a').map((t) => attr(t, 'href')).filter((h): h is string => !!h?.startsWith('#'));
    expect(targets.length).toBeGreaterThan(10);
    for (const t of targets) expect(ids).toContain(t.slice(1));
  });

  it('renders the navigation from the config', () => {
    const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
    for (const item of site.nav) {
      const target = 'section' in item.target ? `#${item.target.section}` : '#cta';
      expect(header).toContain(`href="${target}"`);
      expect(header).toContain(`>${item.label}<`);
    }
  });

  it('opens the roof consultation from every call to action', () => {
    const ctas = all(/<a\b([^>]*)>(?:<span>)?([^<]*)/g).filter((m) => m[2] === site.cta);
    expect(ctas.length).toBeGreaterThan(3);
    for (const [, a] of ctas) expect(a).toContain('data-consult');
    // the roof forms open the same consultation with the address filled in
    expect(tags('form').filter((t) => t.includes('data-roof-form')).length).toBeGreaterThan(0);
  });
});

describe('accessibility of the markup', () => {
  it('labels every drawing or hides it from assistive tech', () => {
    const views = tags('div').filter((t) => t.includes('data-view='));
    expect(views.length).toBeGreaterThan(10);
    for (const v of views) {
      const labelled = v.includes('role="img"') && !!attr(v, 'aria-label');
      expect(labelled || v.includes('aria-hidden="true"')).toBe(true);
    }
  });

  it('gives every image an alt text and every field a label', () => {
    for (const img of tags('img')) expect(attr(img, 'alt')).toBeDefined();
    const fields = [...tags('input'), ...tags('select'), ...tags('textarea')].filter((t) => !t.includes('type="hidden"'));
    expect(fields.length).toBeGreaterThan(3);
    for (const f of fields) {
      const id = attr(f, 'id');
      const named = !!attr(f, 'aria-label') || (!!id && html.includes(`for="${id}"`));
      const wrapped = f.includes('type="radio"'); // radios sit inside their own <label>
      expect(named || wrapped).toBe(true);
    }
  });

  it('describes form errors to screen readers', () => {
    for (const id of ['c-address', 'c-email']) {
      const input = tags('input').find((t) => attr(t, 'id') === id)!;
      const err = attr(input, 'aria-describedby')!;
      expect(html).toMatch(new RegExp(`id="${err}"[^>]*aria-live="polite"`));
    }
  });
});

describe('asset slots and content', () => {
  it('keeps the stable slot names and uses only known slots', () => {
    const required = ['sunseto-hero-home', 'sunseto-roof-panels', 'sunseto-battery', 'sunseto-energy-chart', 'sunseto-network', 'sunseto-story-card', 'sunseto-consultation'];
    for (const name of required) expect(assetSlots).toHaveProperty(name);
    for (const m of all(/data-slot="([^"]+)"/g)) expect(assetSlots).toHaveProperty(m[1]);
  });

  it('shows the pricing and testimonials from the config', () => {
    for (const plan of site.pricing.plans) expect(html).toContain(plan.name);
    expect(html).toContain('13,800');
    expect(renderHead()).toContain(`<title>${site.brand.title}</title>`);
  });

  it('escapes config text so copy edits cannot break the markup', () => {
    const custom = renderPage({ ...site, cta: 'Check <my> "roof"' });
    expect(custom).toContain('Check &lt;my&gt; &quot;roof&quot;');
    expect(custom).not.toContain('Check <my>');
  });
});
