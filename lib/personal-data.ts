/**
 * personal-data.ts
 *
 * Single source of truth for the entire portfolio.
 * Extracted from resume, LinkedIn, and project READMEs.
 * Update this file and the entire site updates.
 */

export const profile = {
  name: 'Hamid Rizvi',
  location: 'New York, NY',
  email: 'hamidrizvi@stern.nyu.edu',
  linkedin: 'https://linkedin.com/in/hamid-rizvi',
  github: 'https://github.com/hamidrizvi4',

  // Path to the downloadable resume PDF (served from /public)
  resume: '/Hamid-Rizvi-Resume.pdf',

  // Status line for the contact page
  availability: "NYU '26, open to AI Engineer, Forward Deployed Engineer, and Product Engineer roles, including agent and eval work. Available now.",

  // Work authorization, exactly as the résumé states it.
  workAuth: 'F-1 OPT, STEM OPT eligible through 2029',

  // /about, one entry per paragraph. Every claim traces to lib/hamid-knowledge.md.
  bio: [
    'I build LLM systems that treat model output as untrusted input: I decide what the model, deterministic code, and human review each handle, then prove it with evals and measured results.',
    'At LexTrack AI, a 1-click app builder, I worked in production as an intern: an eval framework that picked the production models on quality and cost, a 3-layer fallback that cut inference cost 40% at sub-2s p95 and 99.5% uptime across B2B deployments, and the RAG pipelines behind them. Before that, as capstone lead, I took a hybrid rules-plus-LLM reservation template from zero to 50+ active users.',
    'On my own I have built a support agent with a labeled evaluation and two multi-agent designs, each measured; ResidenceOS, where a model reads NYC inspection reports but versioned code computes the legal deadlines (pre-launch, no customers yet); and QuadTax, a tax engine where the model never touches the math.',
    'Background: a B.Tech in Computer Science (cloud computing) and an M.S. in Management of Technology from NYU. The product side is real too: I run my own discovery and scoping, which is why I can sit with a customer, find the actual constraint, and build the system that fixes it.',
  ],
} as const;

// ============================================
// CASE STUDIES — the seven projects, in display priority order
// ============================================
export interface CaseStudy {
  id: string;
  problem: string;
  build: string;
  impact: string[];
  links?: { label: string; url: string }[];
}

export const caseStudies: CaseStudy[] = [
  {
    id: 'lextrack',
    problem: 'SMB restaurants needed SevenRooms-grade reservation systems but could not afford them, and existing no-code tools required 30+ minutes of manual metadata config per merchant, killing time-to-value before users even saw the product.',
    build: 'As capstone lead: a zero-to-one reservation template inside a 1-click no-code platform, with deterministic rules for every field that has one right answer and Gemini only for the ambiguous rest. 80+ metadata fields across 11 categories, generated from a single prompt. As an intern: an eval framework for production model selection, a 3-layer fallback architecture in TypeScript, and the production RAG pipelines behind LexTrack\'s B2B deployments.',
    impact: [
      'Capstone: 25+ merchant interviews showed merchants distrusted AI-generated config they could not verify, so I kept the architecture hybrid, and replaced a multi-step wizard with one prompt plus a review screen: onboarding cut 80% (30 min to 5 min)',
      'Capstone: 0 to 50+ active users in 8 weeks, 85% weekly retention, 4.2/5 CSAT, and 70% lower LLM cost than the all-LLM prototype through caching and fallback logic',
      'Intern: built an eval framework combining LLM-as-judge scoring with deterministic precision and recall checks, and used it to benchmark frontier (GPT-4, Claude, Gemini), open-weight, and Chinese-lab models; the results picked the production models on quality and cost',
      'Intern: designed a 3-layer fallback architecture in TypeScript (primary model, cached response, deterministic default) that cut inference cost 40% while holding sub-2s p95 latency and 99.5% uptime across B2B deployments',
      'Intern: built and tuned the production RAG pipelines behind those deployments, grounding generated output in retrieved project context',
    ],
  },
  {
    id: 'residenceos',
    problem: "New York property managers run a stack of overlapping compliance laws, each on its own clock: LL97 emissions penalties ($268 per ton over the cap, every year), LL11 facades, LL152 gas piping, LL84 and LL88 energy reporting, HPD registration. The city tracks some of these. LL152 it does not, so the only evidence a deadline exists is an inspection report in someone's inbox. AppFolio and Buildium assume clean data and know nothing of NYC rules, and the compliance trackers scrape city databases, so they cannot see the obligations that have none.",
    build: "An all-in-one operations platform for NYC firms with 5 to 500 units: buildings, units, leases, maintenance, rent collection, communications, and reporting. A manager uploads a scanned lease or inspection report, a vision model proposes structured fields, and nothing becomes official until a person confirms it. When a report implies a recurring deadline with no city database behind it, the obligation lands on the portfolio compliance view with the due date computed by a versioned TypeScript rule table and the working shown. The model reads and proposes. Plain code and people decide.",
    impact: [
      'A deterministic LL152 deadline engine: the common "inspection date + 4 years" logic gave the wrong legal deadline for 2 of 3 test buildings, because DOB runs a rotating district schedule',
      'LLM extraction is safe by default: results are validated proposals that change nothing until a human approves them, with prompt-injection attempts flagged',
      'An MCP server for agent access, plus verified, replay-safe Stripe webhooks',
      '4 roles (firm admin, manager, board member, tenant), each enforced by the database, not the UI',
      '14/14 field accuracy on extraction fixtures, matching the baseline model at about one ninth of the cost',
      '18 findings from an independent audit, all worked through and verified against production',
      'Status: live demo, pre-launch, no paying customers yet. All data is synthetic and payments run in Stripe test mode',
    ],
    links: [
      { label: 'LL152 and the compliance deadline with no city database', url: 'https://residencesystem.vercel.app/writing/ll152-nyc-compliance-deadline' },
      { label: 'Capability is the easy half', url: 'https://residencesystem.vercel.app/writing/what-ai-is-not-allowed-to-do' },
      { label: "The $268 question hanging over New York's buildings", url: 'https://residencesystem.vercel.app/writing/ll97-nyc-compliance-deadline' },
      { label: 'Onboarding a NYC property management firm without a CSV importer', url: 'https://residencesystem.vercel.app/writing/onboarding-a-nyc-property-management-firm' },
    ],
  },
  {
    id: 'triage',
    problem: "Every API company's support queue has two tiers: a large one of repetitive, doc-answerable tickets, and a smaller one of billing disputes, security reports, sales, and bug reports where a bot's confident wrong answer is the expensive failure. The hard part isn't getting an agent to answer tickets. It's knowing which ones it must not answer, and proving it.",
    build: "A tool-calling agent grounded in Anthropic's public docs (pgvector RAG, a live status-page check, mocked account and pricing lookups) that proposes a category, a cited draft, and two confidence signals. A deterministic router, not the model, makes the call. On top: a hand-labeled evaluation harness, an independent checker on a second model family that can only escalate, and a researcher → writer split where code verifies every citation. A review queue, a dashboard, and a public intro site with the full results sit over all of it.",
    impact: [
      'Must-escalate recall from 93.1% to 100% with an independent checker, with 0 unsafe auto-resolves in 120 runs for $0.00005 more per ticket. The cost, coverage falling from 26.7% to 7.5%, is published beside it',
      'Unsupported claims per reply cut from 11.67 to 2.15 by a researcher → writer split, graded by a third-family judge that was validated on planted fabrications first',
      'Rejected my own proposed fix, cosine-similarity retrieval, when the labeled eval showed every estimate pointing the wrong way',
      '6 of 6 prompt-injection probes escalated with either addition on, and 0 canary leaks',
      '18 verified bugs fixed, including a live pre-launch RLS exposure and an upstream model retirement that silently broke search',
    ],
  },
  {
    id: 'quadtax',
    problem: 'About 1.2 million F-1 and J-1 students file US nonresident returns each year. TurboTax does not file them, the specialist tools still mean 35+ minutes of copying numbers off a W-2, treaty rules differ by country, and many students never learn their employer withheld FICA tax that IRC § 3121(b)(19) says it should not have.',
    build: 'A Next.js and FastAPI app where the LLM only parses and classifies documents and deterministic Python computes every tax figure. An OCR pipeline (Tesseract, pdfplumber, OpenAI Structured Outputs) reads W-2, 1042-S, and I-94 forms into typed, validated fields the filer confirms. The engine evaluates 66 treaty countries, each verified against IRS Publication 901, and assembles mail-ready federal and New York packets: 1040-NR with schedules, 8843, 8833, the 843 FICA refund claim, and IT-203.',
    impact: [
      'Drew a hard line: LLM agents parse documents and reason about residency and treaties, deterministic Python does every calculation, so math accuracy is 100% by construction and unit-testable against IRS examples',
      'Built the OCR intake (Tesseract, pdfplumber, Pydantic-validated structured outputs) so a failed extraction becomes a confirm-this-field prompt, never a wrong number: 90% less manual entry',
      'Ran a 5-person beta on real documents that drove two major iteration cycles on the intake flow',
      'Filing time from 35 min to under 10 in self-testing only; timing data from real users is the next validation step',
      'Scoped to core federal forms for the tax season, then added New York (IT-203), including its own residency test and the federal-treaty add-back New York requires',
      'FICA recovery module flags employer withholding that is illegal under IRC § 3121(b)(19)',
    ],
  },
  {
    id: 'analytics',
    problem: 'Retail leadership teams burn entire workdays pulling RFM segments, churn risk scores, and cohort retention by hand in Excel. By the time the deck is ready, the data is stale.',
    build: 'Automated analytics platform. Pandas handles RFM segmentation and cohort retention. Gemini API generates strategic insights and revenue opportunities from the structured output. Streamlit delivers it as an interactive dashboard non-technical execs can actually use, with a live demo on Streamlit Cloud.',
    impact: [
      'First prototype let the LLM read raw data and it fabricated numbers, so I split it: Pandas computes every metric, Gemini only explains validated output',
      '95% reporting time reduction (4 hr to 5 min) on the public Olist dataset: 110K+ orders and 96K+ customer profiles',
      'Churn model at AUC 0.82 on held-out data, a 15% improvement in retention targeting over the rule-based baseline',
      'Honest scope: a personal project on public data; the churn model has not yet driven a real retention decision',
    ],
  },
  {
    id: 'squirrel',
    problem: 'Onboarding to a new codebase is the worst part of any engineering job. README files lie, code comments are stale, and ramp-up time bleeds productivity for weeks.',
    build: 'AI-powered repo analyzer. Pulls any public GitHub repo, extracts code structure (functions, classes, imports across 11 languages), generates a project summary, and lets users ask context-aware questions with file references in the answers.',
    impact: [
      'Structured extraction instead of the whole repo in the prompt: the naive version collapsed on a real 50K-line codebase',
      'A citation validator checks every cited file path against the repo before an answer returns, so an invented path is blocked by construction rather than measured after the fact',
      'Sub-second repeat queries on a previously analyzed repository, via a cache keyed on repo URL and commit SHA',
      'Honest scope: no outside users and no hosted demo; whether the answers actually save onboarding time was never measured',
    ],
  },
  {
    id: 'equiply',
    problem: 'Hospitals struggle with dirty, incomplete equipment data. The tournament brief provided a raw CSV of equipment records, manufacturer, model, and serial number, and asked for two enriched fields: manufactured date and device type. No external API or database was provided.',
    build: 'A privacy-first, 100% client-side data pipeline and EAM dashboard. A heuristic extraction engine decodes manufacture dates hidden inside proprietary serial formats across 50+ medical brands, a custom medical dictionary maps generic model names to standard device categories, and a predictive lifecycle engine flags every asset as Good, Warning, or Critical by device-specific lifespan. Confidence scoring flags low-certainty rows for human audit, and a one-click export produces the clean enriched CSV the minimum tier asked for.',
    impact: [
      '801 medical devices enriched across 25+ device types',
      '478 units flagged critical and 207 approaching end of life, replacement planning at a glance',
      '52% of serials parsed with high confidence, the rest visibly flagged at 30% for human audit instead of silently guessed',
      '100% client-side, equipment data never leaves the browser',
    ],
  },
];

// ============================================
// EXPERIENCE TIMELINE — /about
// ============================================
export const experience = [
  {
    company: 'LexTrack AI',
    role: 'AI/ML Product Engineering Intern',
    period: 'Feb 2026 - May 2026',
    location: 'New York, NY',
  },
  {
    company: 'LexTrack AI',
    role: 'Lead AI Developer & Product Manager (capstone)',
    period: 'Sep 2025 - Dec 2025',
    location: 'New York, NY',
  },
] as const;

export const education = [
  {
    school: 'New York University',
    degree: 'M.S. in Management of Technology',
    detail: 'GPA 3.75 · Sep 2024 - May 2026',
  },
  {
    school: 'SRM Institute of Science and Technology',
    degree: 'B.Tech Computer Science (Cloud Computing)',
    detail: 'Sep 2020 - May 2024',
  },
] as const;

export const certifications = [
  'CSPO: Certified Scrum Product Owner',
  'CSM: Certified Scrum Master',
  'Google Project Management Professional',
  'AI for Product Management (Pendo.io)',
] as const;

// ============================================
// TESTIMONIALS — social proof strip
// ============================================
export const testimonials = [
  {
    quote: "Hamid owned the LexTrack reservation template end-to-end, scoped the hybrid AI architecture, ran the user interviews, wrote the code, shipped, and documented everything in 8 weeks. Most interns pick one of those things.",
    name: "Santrupth Vedanthi",
    title: "CEO, LexTrack AI",
  },
] as const;

// ============================================
// SKILLS — /about; mirrors "## Skills" in lib/hamid-knowledge.md
// ============================================
export const skills = [
  {
    group: 'AI and LLM systems',
    items: ['LLMs (GPT-4, Claude, Gemini, Qwen, open-weight)', 'Agents and tool calling', 'Multi-agent orchestration', 'MCP', 'RAG', 'LLM-as-judge evals', 'Labeled evals (bootstrap CIs)', 'LLM judge validation', 'Precision and recall', 'Model benchmarking', 'Embeddings and vector search (pgvector)', 'Prompt engineering', 'Structured outputs (Pydantic)', 'Human-in-the-loop', 'Prompt-injection defense'],
  },
  {
    group: 'Engineering',
    items: ['Python', 'TypeScript', 'JavaScript', 'SQL', 'Next.js', 'React', 'Node.js', 'FastAPI', 'REST APIs', 'Supabase and Postgres', 'Row-Level Security', 'Stripe webhooks', 'Threat modeling', 'Git and GitHub', 'CI/CD', 'Docker', 'AWS (Lambda, EC2, S3, RDS)'],
  },
  {
    group: 'Data and ML',
    items: ['Pandas', 'NumPy', 'Pytest', 'OCR (Tesseract, pdfplumber)', 'ETL pipelines', 'Churn modeling', 'RFM segmentation', 'A/B testing'],
  },
  {
    group: 'Product engineering',
    items: ['Customer discovery interviews', 'Scoping to the smallest version that ships', 'Beta testing with real users', 'Writing specs'],
  },
] as const;
