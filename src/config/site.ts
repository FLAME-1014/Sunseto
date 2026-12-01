import type { Letter, NavItem, Plan, Stat, Step, UspRow } from './types';

/**
 * All editable copy, numbers, testimonials, plans and navigation.
 * Text and figures are limited to what the reference recording and its source page show.
 * Sunseto is a concept brand: rename it here and every page string follows.
 */
export const site = {
  brand: {
    name: 'Sunseto',
    wordmark: 'sunseto',
    seal: '陽',
    title: 'Sunseto — Keep today’s sun for tonight',
    description:
      'Rooftop solar and a home battery on one monthly plan, for homes in Japan. Nothing to buy up front, nothing to maintain.',
  },

  nav: [
    { label: 'How it works', target: { section: 'hiw' } },
    { label: 'Homes', target: { section: 'usp' } },
    { label: 'Network', target: { section: 'network' } },
    { label: 'Pricing', target: { section: 'pricing' } },
    { label: 'Company', target: { section: 'why' } },
  ] satisfies NavItem[],

  /** the label every roof-check call to action uses */
  cta: 'Check my roof',

  hero: {
    eyebrow: 'Solar + storage for homes in Japan',
    title: ['Keep today’s sun', 'for tonight'] as [string, string],
    lede: ['Rooftop solar and a home battery, one monthly', 'plan. Nothing to buy, nothing to maintain.'] as [string, string],
    addressPlaceholder: 'Your address or postcode',
    info: {
      roofToday: { label: 'On the roof today', value: '18.4 kWh' },
      savedTonight: { label: 'Saved for tonight' },
      sunset: { label: 'Sunset tonight', value: '18:12' },
    },
  },

  usp: [
    {
      eyebrow: 'Spend less',
      title: ['Pay for sunshine,', 'not for fuel ships'],
      media: 'sunseto-hero-home',
      ornaments: ['sakura'],
      layout: [2, 1, 3],
    },
    {
      eyebrow: 'Stay on',
      title: ['The lights stay on', 'when the typhoon comes'],
      media: 'sunseto-battery',
      ornaments: ['crane', 'lantern'],
      layout: [3, 2, 1],
    },
    {
      eyebrow: 'See it',
      title: ['Every kilowatt,', 'in your pocket'],
      media: 'sunseto-phone',
      ornaments: ['fan'],
      layout: [2, 3, 1],
    },
  ] satisfies UspRow[],

  hiw: {
    intro: {
      eyebrow: 'From roof to room',
      title: ['Your roof becomes', 'a small power station'] as [string, string],
      body:
        'We survey your roof from above, design a system around your household, and fit the panels and battery in a day. After that, one plan covers the monitoring, the repairs and every replacement part for as long as you stay.',
    },
    step1: {
      eyebrow: 'Step 1',
      title: 'Choose a plan',
      subtitle: 'One fixed monthly price',
      body:
        'Pick the size that suits your household. Panels, battery, installation and upkeep are all included, so there is nothing to buy up front.',
      cta: { label: 'See my price', target: { section: 'pricing' } },
    } satisfies Step,
    step1Stats: [
      { label: 'Plans from', value: '¥9,800', unit: '/ month', note: 'Panels, battery, fitting and upkeep in one price.' },
      { label: 'Kyoto, Higashiyama', value: '4.8', unit: 'kW', note: 'Sixteen panels laid into the kawara, clear of the ridge and the eaves.' },
      { label: 'Up front', value: '¥0', note: 'Nothing to buy and nothing to maintain, for as long as you stay.' },
    ] satisfies Stat[],
    phone: { title: ['Evening,', 'on sunshine'] as [string, string], toggle: ['Plan', 'Switch on'] as [string, string], time: '9:41' },
    step2: {
      eyebrow: 'Step 2',
      title: 'We fit it',
      subtitle: 'One day, one local crew',
      body:
        'A local installer handles the permits, fits the panels and battery, and connects everything to your fuse box. Most homes are finished between breakfast and sunset.',
    } satisfies Step,
    step3: {
      eyebrow: 'Step 3',
      title: 'Switch on',
      subtitle: 'Sunshine, then stored sunshine',
      body:
        'The panels run your home by day and fill the battery for the evening. When the grid goes down, your house simply carries on.',
    } satisfies Step,
    step3Stats: [
      { label: 'Shiga, 18:40', value: '13.5', unit: 'kWh', note: 'Stored by mid-afternoon, it lights the farmhouse well into the night.' },
      { label: 'When the grid drops', value: '0.02', unit: 's', note: 'The battery takes over before a lamp can flicker.' },
      { label: 'A typical evening', value: '82', unit: '%', note: 'of it runs on the afternoon’s sun.' },
    ] satisfies Stat[],
    chart: {
      tabs: ['This week', 'Savings'] as [string, string],
      unit: 'kWh',
      /** Wednesday's reading; the meter counts up to it as the chart scrolls in */
      chip: { value: 11.9, day: 'Wed' },
      legend: ['Solar', 'Forecast', 'Home', 'Battery'] as [string, string, string, string],
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      axis: [24, 16, 8, 0],
    },
  },

  why: {
    calm: { eyebrow: 'Why now', lines: ['Japan’s grid was built', 'for a calmer climate'] },
    risks: {
      eyebrow: 'What we face',
      lines: [
        'Your bill follows the price of imported fuel',
        'One storm can darken a whole prefecture',
        'After an earthquake, the lines can stay down for days',
      ],
    },
    roofs: {
      eyebrow: 'Roof by roof',
      lines: ['Each Sunseto home shares what it', 'doesn’t use, and together they become', 'a power station spread across Japan'],
    },
  },

  network: {
    eyebrow: 'Neighbours, connected',
    title: ['Every roof lends', 'a little light'] as [string, string],
    body: [
      'Neighbouring Sunseto homes trade power with each other.',
      'When one house runs short, the street covers it, and the',
      'whole network grows steadier with every new roof.',
    ],
  },

  letters: {
    eyebrow: 'From the neighbours',
    title: ['Letters from', 'the street'] as [string, string],
    intro: 'Three homes and three evenings, in their own words, on the back of a postcard.',
    items: [
      {
        quote: 'Our machiya is a hundred and ten years old. The crew laid the panels into the kawara as if they had always been there.',
        name: 'Haru Morimoto',
        place: 'Higashiyama, Kyoto',
        fact: 'Naka plan · 4.8 kW · on since April',
        postcode: '605-0826',
        postmark: ['KYOTO', '16.4.25', '18-40'],
        stamp: 'kyoto',
        ink: '#2e3f7a',
        tilt: -1.6,
      },
      {
        quote: 'The typhoon took the street’s power for eleven hours. Our lamps never flickered, so the neighbours came round for tea.',
        name: 'Emi Watanabe',
        place: 'Tateyama, Chiba',
        fact: 'Ō plan · 11 h through the outage',
        postcode: '294-0045',
        postmark: ['TATEYAMA', '09.9.25', '21-15'],
        stamp: 'chiba',
        ink: '#26345f',
        tilt: 1.2,
      },
      {
        quote: 'Our bill used to rise and fall with the price of oil. Now it is one number, and the evenings run on the afternoon.',
        name: 'Kenji Sato',
        place: 'Onomichi, Hiroshima',
        fact: 'Ko plan · ¥9,800 a month',
        postcode: '722-0035',
        postmark: ['ONOMICHI', '02.7.25', '19-05'],
        stamp: 'onomichi',
        ink: '#c8452c',
        tilt: -0.7,
      },
    ] satisfies Letter[],
    stampBand: ['NIPPON', '84'] as [string, string],
  },

  consultation: {
    title: ['Keep the', 'evening'] as [string, string],
    eyebrow: 'Tomorrow starts tonight',
    body: 'Tell us where you live. We’ll look at your roof from above and send you a price for your home within two days.',
    imageAlt: 'A couple taking tea in a sunlit Japanese room',
    form: {
      heading: 'Check my roof',
      address: 'Your address or postcode',
      household: 'Who lives at home',
      email: 'Email',
      submit: 'Check my roof',
      sending: 'Sending…',
      close: 'Close',
      errors: {
        address: 'Enter your address or postcode.',
        email: 'Enter an email address so we can send your price.',
      },
      success: {
        heading: 'Tomorrow starts tonight',
        body: 'We’ll look at your roof from above and send you a price for your home within two days.',
      },
      /** honest note while no backend exists; empty string hides it */
      demoNotice: 'Sunseto is a concept brand. This demo does not send or store your details.',
    },
  },

  pricing: {
    eyebrow: 'Pricing',
    title: ['One plan, sized', 'to your evenings'] as [string, string],
    body:
      'Tell us who lives at home. We size the panels and the battery so the afternoon carries you into the night, and charge one monthly price for all of it.',
    householdLabel: 'Who lives at home',
    defaultHousehold: 3,
    carriesLabel: 'Carries your evening to',
    perMonth: 'a month',
    rows: { panels: 'Panels', battery: 'Battery', fitting: 'Fitting', monitoring: 'Monitoring and repairs', upfront: 'Up front' },
    fixed: { fitting: 'One day, one local crew', monitoring: 'Included', upfront: '¥0' },
    note: 'Prices include tax. We confirm yours after we have looked at your roof.',
    plans: [
      { id: 'ko', kanji: '小', name: 'Ko', people: '1–2 people', sizes: [1, 2], price: 9800, panels: '3.2 kW, 11 panels', battery: '5 kWh' },
      { id: 'naka', kanji: '中', name: 'Naka', people: '3–4 people', sizes: [3, 4], price: 13800, panels: '4.8 kW, 16 panels', battery: '10 kWh' },
      { id: 'o', kanji: '大', name: 'Ō', people: '5–6 people', sizes: [5, 6], price: 17800, panels: '6.4 kW, 21 panels', battery: '13.5 kWh' },
    ] satisfies Plan[],
    /** how far into the night each household size is carried, and how dark that sky is (0 dusk, 1 deep night) */
    night: {
      1: { until: '10:30 pm', depth: 0.3 },
      2: { until: '9:30 pm', depth: 0.24 },
      3: { until: '12:10 am', depth: 0.58 },
      4: { until: '11:20 pm', depth: 0.52 },
      5: { until: 'Sunrise', depth: 1 },
      6: { until: '4:40 am', depth: 0.92 },
    } as Record<number, { until: string; depth: number }>,
  },

  footer: {
    greeting: 'Good evening',
    /** labels shown in the recording; they have no destination pages yet, so they render as text until an href is set */
    links: [
      { label: 'Journal' },
      { label: 'Installers' },
      { label: 'Careers' },
      { label: 'Terms' },
      { label: 'Privacy' },
      { label: 'Help' },
    ] as { label: string; href?: string }[],
    social: [{ label: 'X' }, { label: 'Linkedin' }, { label: 'Instagram' }] as { label: string; href?: string }[],
  },
};

export type Site = typeof site;
