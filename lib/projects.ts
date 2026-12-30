/**
 * projects.ts
 *
 * The work index for the new site: tier, order, and presentation metadata
 * only. The write-ups themselves stay in lib/personal-data.ts (caseStudies)
 * and lib/deep-dives.ts, keyed by the same slug.
 *
 * Tiers follow the FDE "depth over volume" structure: LexTrack is
 * experience, three projects are featured (the Triage Agent leads: public
 * code and a real evaluation), the rest is earlier work.
 *
 * Images live under public/work/<slug>/. A project without them renders a
 * tinted placeholder card in every slot (components/home/ProjectVisual.tsx).
 */

export type Tier = 'experience' | 'featured' | 'earlier';

export interface Shot {
  src: string;
  alt: string;
  /** Width / height. Detail shots keep their natural shape in galleries. */
  ratio?: number;
  /** false: case study only, left out of the home "Up close" strip. */
  upClose?: boolean;
  /** What to look at, in a few words. Shown under the shot in "Up close". */
  caption?: string;
}

/** The hero film on a case study: components/work/ProjectFilm.tsx. */
export interface Film {
  src: string;
  /** 960 × 540 version for phones. */
  small: string;
  poster: string;
  seconds: number;
  /** What the data in it is, and where its figures come from. */
  caption: string;
  /** The film in words, one line per scene. */
  text: string[];
}

export interface Project {
  slug: string;
  title: string;
  year: string;
  /** Exact dates, as on the résumé. Shown on the case study; rows show the year. */
  dates?: string;
  role: string;
  /** One-line category shown in work rows. */
  category: string;
  tier: Tier;
  /** Status or disclosure line shown under the case study title. */
  note?: string;
  /** 16:9 case study hero. A film, when there is one, takes its place. */
  hero?: Shot;
  film?: Film;
  /** 4:5 hover preview for the work list. */
  preview?: Shot;
  /** Detail shots for the "Up close" gallery. */
  details?: Shot[];
}

export const projects: Project[] = [
  {
    slug: 'lextrack',
    title: 'LexTrack AI',
    year: '2025 — 2026',
    role: 'AI/ML Product Engineering Intern · Capstone Product Manager & Developer',
    category: 'Production RAG, evals, and fallbacks',
    tier: 'experience',
    hero: {
      src: '/work/lextrack/team.jpeg',
      alt: 'Hamid and the LexTrack AI capstone team at NYU Tandon, standing beside the project poster with their faculty advisor.',
    },
    preview: {
      src: '/work/lextrack/poster.jpeg',
      alt: 'LexTrack AI capstone poster: sponsor vision, project scope, key findings, the reservation app user workflow, and the pricing model.',
    },
    details: [
      {
        src: '/work/lextrack/ai-metadata.png',
        caption: 'One sentence to a full configuration',
        alt: 'AI metadata enrichment feature: a user describes their restaurant in one line, the system generates the configuration with suggested fields, and the reservation app renders a live preview.',
        ratio: 2032 / 1008,
      },
      {
        src: '/work/lextrack/poster.jpeg',
        caption: 'The capstone poster at NYU Tandon',
        alt: 'LexTrack AI capstone poster: sponsor vision, project scope, key findings, the reservation app user workflow, and the pricing model.',
        ratio: 1179 / 860,
      },
    ],
  },
  {
    slug: 'triage',
    title: 'Claude Support Triage Agent',
    year: '2026',
    dates: 'Nov — Dec 2026',
    role: 'Solo build, evaluation, and audit',
    category: 'Multi-agent triage, scored against hand labels',
    tier: 'featured',
    note: "Independent portfolio project, not affiliated with or endorsed by Anthropic. Built entirely on Anthropic’s public developer documentation. Tickets are synthetic and the labels are mine.",
    film: {
      src: '/work/triage/film.mp4',
      small: '/work/triage/film-small.mp4',
      poster: '/work/triage/film-poster.jpg',
      seconds: 38.6,
      caption: 'Synthetic tickets, and the screens are the live app. The survey is Gartner, 5,728 customers, December 2023. The results are 40 labeled tickets, three runs each.',
      text: [
        'Support teams answer the same questions all day long. Some, the docs already answer. For others, a wrong answer is expensive.',
        '64% of customers would rather companies didn’t use AI for support, and 42% worry it will give them wrong answers.',
        'So in Triage Control the model doesn’t decide. Every ticket gets a score, and code picks the route.',
        'Two real runs both scored 0.87. A streaming question was answered. A leaked API key went to a person, because security always does.',
        'How to use it: filter the queue, open a ticket, see why it went to you, then approve, edit or reject the draft.',
        '72 runs needed a person and 67 reached one, which is 93.1%. A second model that can only say no takes that to 100%, and the share answered with no person drops from 26.7% to 7.5%.',
      ],
    },
    preview: {
      src: '/work/triage/preview.jpg',
      alt: 'One triaged ticket: confidence 0.6 × 0.85 + 0.4 × 0.80 = 0.83, which clears the 0.80 threshold by 0.03, so it was auto-resolved, with the drafted reply below.',
    },
    details: [
      {
        src: '/work/triage/intro.jpg',
        caption: 'Code picks the route, not the model',
        alt: 'Triage Control’s intro page: “Resolves what the docs answer. Routes what they can’t.” Beside it, a ticket runs through search_docs and check_status to route(), scores 0.87 and is auto-resolved.',
        ratio: 2400 / 1500,
      },
      {
        src: '/work/triage/evaluation.jpg',
        caption: 'Every eval run, misses in red',
        alt: 'Evaluation section, “Scored against hand labels, including what didn’t work”: every run as one square, 5 of them red for answers that should have gone to a person, above 93.1% must-escalate recall, 1.7 unsafe auto-resolves per run, 84.7% precision, and 26.7% coverage.',
        ratio: 2400 / 1500,
      },
      {
        src: '/work/triage/dashboard.jpg',
        caption: 'Confidence against the 0.80 line',
        alt: 'Dashboard: 37 of 40 runs completed, 37.5% auto-resolved, 62.5% sent to a person, 58.9 seconds average time to draft, and a chart of confidence ticket by ticket against the 0.80 line.',
        ratio: 2400 / 1500,
      },
      {
        src: '/work/triage/queue.jpg',
        alt: 'Review queue: 37 tickets awaiting review, with filters by category and reason, and each ticket’s routing reason and confidence.',
        ratio: 2400 / 1500,
        upClose: false,
      },
      {
        src: '/work/triage/ticket.jpg',
        alt: 'A billing ticket open in the queue: escalated because billing always goes to a person, with the original ticket, the trace of tool calls, and reject, edit and approve buttons.',
        ratio: 2400 / 1500,
        upClose: false,
      },
      {
        src: '/work/triage/confidence.jpg',
        alt: 'An auto-resolved ticket: the confidence breakdown clears the 0.80 threshold by 0.03, above the drafted reply with its two citations.',
        ratio: 2400 / 1500,
        upClose: false,
      },
    ],
  },
  {
    slug: 'residenceos',
    title: 'ResidenceOS',
    year: '2026',
    dates: 'Sep — Oct 2026',
    role: 'Founder, with AI coding agents',
    category: 'Compliance desk for NYC apartment buildings',
    tier: 'featured',
    note: 'Pre-launch. The live demo runs on an invented firm, and there are no paying customers yet. Every building, person, and firm in the pictures is invented.',
    film: {
      src: '/work/residenceos/film.mp4',
      small: '/work/residenceos/film-small.mp4',
      poster: '/work/residenceos/film-poster.jpg',
      seconds: 52.6,
      caption: 'The firm, buildings and people are invented. The deadlines and penalties are the city’s, from NYC Department of Buildings pages.',
      text: [
        'Ever missed a deadline? One missed gas filing can cost $5,000. A late facade report costs $1,000 every month.',
        'There are 13 kinds of deadline to track across the buildings a firm runs.',
        'In the first year of Local Law 97, 1,911 of 29,031 buildings did not file by the deadline.',
        'ResidenceOS is the compliance desk for New York apartment buildings: one list, every Monday.',
        'How to use it: see what is due and what comes first, then check every law for every building on one grid.',
        'It reads each report twice and asks when the answers differ. It says when a report names another building, and flags text written to fool a computer.',
        'An inspection report is not a filing, so it keeps both papers, and nothing counts until a person confirms it.',
        'Violations, tenant notices and heat complaints are there too, on a phone as well.',
      ],
    },
    preview: {
      src: '/work/residenceos/preview.jpg',
      alt: 'ResidenceOS on a phone: this week’s list for four buildings, with 1 deadline overdue, 21 due soon, 9 later, and 8 dates to confirm.',
    },
    details: [
      {
        src: '/work/residenceos/skyline.webp',
        caption: 'The homepage, drawn live in 3D',
        alt: 'ResidenceOS homepage: the Manhattan skyline at dusk above the name ResidenceOS and the line “The compliance desk for New York apartment buildings”.',
        ratio: 2000 / 1149,
      },
      {
        src: '/work/residenceos/this-week.webp',
        caption: 'The weekly list',
        alt: 'This week, for a firm with four buildings: 1 deadline overdue, 21 due soon, 9 later, a year-ahead grid by building, and what is waiting for a person to confirm.',
        ratio: 2000 / 1250,
      },
      {
        src: '/work/residenceos/hostile-document.webp',
        caption: 'Prompt injection, caught and shown',
        alt: 'A gas certification with planted instructions. The app lists each passage “of the kind used to trick a computer” and says it did not act on any of it.',
        ratio: 2000 / 1250,
      },
      {
        src: '/work/residenceos/headline.webp',
        alt: '“One list, every Monday, for every building you manage”, beside a city at night seen from above, with labels for the districts whose gas deadlines come next.',
        ratio: 2000 / 1149,
        upClose: false,
      },
      {
        src: '/work/residenceos/year-ahead.webp',
        alt: 'One building’s deadlines across twelve months, each marked with the day it is due.',
        ratio: 2000 / 1250,
        upClose: false,
      },
      {
        src: '/work/residenceos/sign-in.webp',
        alt: 'Sign-in form over a scene of small snow-topped brick buildings.',
        ratio: 2000 / 1250,
        upClose: false,
      },
    ],
  },
  {
    slug: 'quadtax',
    title: 'QuadTax',
    year: '2026',
    dates: 'May — Jul 2026',
    role: 'Tech and product lead, with AI coding agents',
    category: 'AI-assisted tax filing for international students',
    tier: 'featured',
    note: 'A working prototype for tax year 2025, not launched yet. The code is on GitHub. The screenshots and film are a production build with a made-up student, Ming Chen. The papers are test data rather than photos; the forms and refunds are real output of the tax engine.',
    film: {
      src: '/work/quadtax/film.mp4',
      small: '/work/quadtax/film-small.mp4',
      poster: '/work/quadtax/film-poster.jpg',
      seconds: 41.4,
      caption: 'Ming Chen is made up. The refund is what the tax engine returned for this student’s papers. The student count is Open Doors 2025, from IIE.',
      text: [
        'There are 1,177,766 international students in the US. Even with no income, nonresident students on F and J visas file a Form 8843.',
        'One student at a New York university can need five papers, eight forms and three envelopes. By hand?',
        'QuadTax: your papers in, your US tax return out.',
        'How to use it. First, drop in your papers. AI reads them, so you don’t type them.',
        'Second, answer the few things your papers don’t say. The 1040-NR fills itself in, and plain, tested code does the tax.',
        'Third, print, sign and mail: one PDF for each envelope.',
        'And money comes back. For this student: $511.00 federal, $319.00 from New York and $1,912.50 of Social Security and Medicare, $2,742.50 in total.',
      ],
    },
    preview: {
      src: '/work/quadtax/preview.jpg',
      alt: 'The papers QuadTax reads: a passport, I-94, I-20, 1042-S and W-2, all for a made-up student.',
    },
    details: [
      {
        src: '/work/quadtax/landing.jpg',
        caption: 'Papers in, tax return out',
        alt: 'QuadTax landing page: “Your papers in. Your US tax return out.”, beside a passport, W-2, I-20, I-94 and 1042-S.',
        ratio: 2400 / 1500,
      },
      {
        src: '/work/quadtax/papers.jpg',
        caption: 'Five papers read in one drop',
        alt: 'Step one, “Add your papers”: a passport, I-94, I-20, W-2 and 1042-S, all read.',
        ratio: 2400 / 1500,
      },
      {
        src: '/work/quadtax/forms-ready.jpg',
        caption: 'Forms ready to sign and mail',
        alt: 'Step three, “Your forms are ready”: a $511 federal refund and a $319 New York refund, each with its PDF, mailing address, and checklist.',
        ratio: 2400 / 1500,
      },
      {
        src: '/work/quadtax/check.jpg',
        alt: 'Step two, “Check what we read”: the amounts from the W-2 and 1042-S in blue, ready to compare with the paper.',
        ratio: 2400 / 1500,
        upClose: false,
      },
      {
        src: '/work/quadtax/form.jpg',
        alt: 'The landing page shows a real 1040-NR filling itself in: “AI only reads. The tax itself is plain, tested code.”',
        ratio: 2400 / 1500,
        upClose: false,
      },
      {
        src: '/work/quadtax/refund.jpg',
        alt: '“And money comes back”: $511.00 federal, $319.00 New York, and $1,912.50 of Social Security and Medicare, $2,742.50 in total, from the engine’s run for a made-up student.',
        ratio: 2400 / 1500,
        upClose: false,
      },
    ],
  },
  {
    slug: 'analytics',
    title: 'AI Purchase Analytics',
    year: '2025',
    role: 'Personal project',
    category: 'Pandas computes, Gemini explains',
    tier: 'earlier',
    note: 'Built on the public Olist e-commerce dataset, not client data.',
    hero: {
      src: '/work/analytics/hero.jpg',
      alt: 'Purchase Analytics dashboard on the Olist dataset: $19.8M total revenue, 110,194 orders, 93,357 active customers, and a $179.47 average order value.',
    },
    details: [
      {
        src: '/work/analytics/segments.jpg',
        alt: 'Customer segments view: Champions, Loyal Customers, Potential Loyalists, At Risk, and Lost, with a Gemini-written retention strategy for the selected segment.',
        ratio: 2400 / 1367,
      },
      {
        src: '/work/analytics/dataviz.jpg',
        alt: 'Revenue over time and an RFM segmentation donut chart.',
        ratio: 2400 / 1369,
      },
      {
        src: '/work/analytics/ai-insights.jpg',
        alt: 'AI-powered insights panel: three model-written observations about revenue concentration and segment opportunities, generated from Pandas-computed metrics.',
        ratio: 2400 / 1370,
      },
    ],
  },
  {
    slug: 'squirrel',
    title: 'Squirrel AI',
    year: '2025',
    role: 'Product manager · 2-person team',
    category: 'Codebase Q&A with validated citations',
    tier: 'earlier',
    hero: {
      src: '/work/squirrel/hero.jpg',
      alt: 'Squirrel AI landing page: "Understand any GitHub repository in seconds with AI", with Try it now and View examples buttons.',
    },
    details: [
      {
        src: '/work/squirrel/analyze.jpg',
        alt: 'Squirrel AI repository analysis input with popular example repositories (React, Vue.js, FastAPI).',
        ratio: 2400 / 1357,
      },
      {
        src: '/work/squirrel/features.jpg',
        alt: 'Squirrel AI feature cards: smart analysis, instant Q&A, multi-language support, and caching.',
        ratio: 2400 / 1357,
      },
    ],
  },
  {
    slug: 'equiply',
    title: 'Equiply Asset Intelligence',
    year: 'Tournament',
    role: 'Solo · Optimal Tier submission',
    category: 'Client-side data enrichment',
    tier: 'earlier',
    hero: {
      src: '/work/equiply/hero.png',
      alt: 'Equiply lifecycle dashboard: 801 total assets, 478 critical, 207 warning, and 52% date confidence, with an urgent-action banner and search filters.',
    },
    details: [
      {
        src: '/work/equiply/distribution.png',
        alt: 'Device type distribution donut across 801 assets, led by patient monitors and defibrillators.',
        ratio: 2356 / 1428,
      },
      {
        src: '/work/equiply/table.png',
        alt: 'Enriched equipment table: manufacturer, model, serial number, device type, decoded manufacture date, lifecycle status, and confidence.',
        ratio: 2368 / 1422,
      },
    ],
  },
];

export const byTier = (tier: Tier) => projects.filter((p) => p.tier === tier);

/** "Up close" strip: real detail shots only, no placeholders, in this project order. */
const UP_CLOSE_ORDER = ['triage', 'residenceos', 'quadtax', 'lextrack'];

export const galleryShots = UP_CLOSE_ORDER.flatMap((slug) => {
  const p = projects.find((x) => x.slug === slug)!;
  return (p.details ?? []).filter((shot) => shot.upClose !== false).map((shot) => ({ project: p, shot }));
});
