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
  email: 'hamidrizvi4@gmail.com',
  linkedin: 'https://linkedin.com/in/hamid-rizvi',
  github: 'https://github.com/hamidrizvi4',

  // Path to the downloadable resume PDF (served from /public)
  resume: '/Hamid-Rizvi-Resume.pdf',

  // Status line for the contact page
  availability: "NYU ’26, open to AI Engineer, Forward Deployed Engineer, and Product Engineer roles, including agent and eval work. Based in New York, open to relocation. Available now.",

  // Work authorization. Not on the current résumé; Hamid confirmed this wording earlier.
  workAuth: 'F-1 OPT, STEM OPT eligible through 2029',

  // /about, one entry per paragraph. Every claim traces to lib/hamid-knowledge.md.
  bio: [
    'I build LLM systems that treat model output as untrusted input: I decide what the model, deterministic code, and human review each handle, then prove it with evals and measured results.',
    'At LexTrack AI, a 1-click app builder, I worked in production as an intern: benchmarks the team used to choose its production models, a 3-layer fallback that cut inference cost 40% at sub-2s p95 and 99.5% uptime across B2B deployments, and the RAG pipelines behind them. Before that, as capstone product manager and developer, I took a hybrid rules-plus-LLM reservation template from zero to 50+ active users.',
    'On my own I have built a support agent with a labeled evaluation and two multi-agent designs, each measured; ResidenceOS, where a model reads NYC inspection reports but plain code works out the legal deadlines (pre-launch, no customers yet); and QuadTax, where AI reads the tax papers but never calculates the tax.',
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
    build: 'As capstone lead: a zero-to-one reservation template inside a 1-click no-code platform, with deterministic rules for every field that has one right answer and Gemini only for the ambiguous rest. 80+ metadata fields across 11 categories, generated from a single prompt. As an intern: benchmarks for production model selection, a 3-layer fallback architecture in TypeScript, and the production RAG pipelines behind LexTrack’s B2B deployments.',
    impact: [
      'Capstone: 25+ merchant interviews showed merchants distrusted AI-generated config they could not verify, so I kept the architecture hybrid, and replaced a multi-step wizard with one prompt plus a review screen: onboarding cut 80% (30 min to 5 min)',
      'Capstone: 0 to 50+ active users in 8 weeks, 85% weekly retention, 4.2/5 CSAT, and 70% lower LLM cost than the all-LLM prototype through caching and fallback logic',
      'Intern: benchmarked GPT-4, Claude, Gemini, and open-weight models (DeepSeek, Qwen) on precision, recall, latency, and cost; the team used the results to choose its production models',
      'Intern: designed a 3-layer fallback architecture in TypeScript (primary model, cached response, deterministic default) that cut inference cost 40% while holding sub-2s p95 latency and 99.5% uptime across B2B deployments',
      'Intern: built and tuned the production RAG pipelines behind those deployments, grounding generated output in retrieved project context',
    ],
  },
  {
    id: 'residenceos',
    problem: 'New York apartment buildings answer to more than a dozen kinds of city deadline: gas piping, facades, boilers, elevators, energy, bedbug reports, tenant notices. Each runs on its own clock. Firms with 5 to 50 buildings usually have one person who does it on top of another job, with the proof scattered across inboxes. And an inspection is not a filing: when the city sends a violation, the firm needs proof that the certification was submitted, and what it often has is the plumber’s report. One missed gas filing can cost $5,000.',
    build: 'A compliance desk that answers three questions, in this order: what is due and when, what proof is missing, and who to call. It works out each building’s deadlines from the city’s rules, reads uploaded or emailed inspection reports, and keeps the proof of filing ready to send. Also built: city violations from public records, a proof binder as one PDF, January tenant notices, full data export, and a console for setup staff that opens only when the customer allows it.',
    impact: [
      'A deadline engine for 13 types of city deadline. The common "date + 4 years" logic for gas inspections was wrong for 2 of 3 test buildings, because the city runs a rotating district schedule',
      'The city’s gas schedule was checked against 110,668 published violations, and all 18 districts agreed',
      'Nothing counts until a person at the firm approves it. On 32 held-out synthetic documents the reader got 98% of fields right and caught all 7 prompt-injection files',
      'Customer data is isolated with row-level security on all 43 tables, tested by about 200 attack checks',
      'Cut from an all-in-one tool to one buyer and one job, at one published price: $19 per building per month, $149 minimum',
    ],
    links: [
      { label: 'When is your LL152 gas certification due? Look at the district, not the last inspection', url: 'https://residencesystem.vercel.app/writing/ll152-nyc-compliance-deadline' },
      { label: 'LL152 violations: what counts as proof, and how to put it together', url: 'https://residencesystem.vercel.app/writing/ll152-violation-proof' },
      { label: 'What our document reader is not allowed to do', url: 'https://residencesystem.vercel.app/writing/what-ai-is-not-allowed-to-do' },
      { label: 'LL97 for a small portfolio: the May 1 report, and what 2030 changes', url: 'https://residencesystem.vercel.app/writing/ll97-nyc-compliance-deadline' },
    ],
  },
  {
    id: 'triage',
    problem: "Every API company’s support queue has two tiers: a large one of repetitive, doc-answerable tickets, and a smaller one of billing disputes, security reports, sales, and bug reports where a bot’s confident wrong answer is the expensive failure. The hard part isn’t getting an agent to answer tickets. It’s knowing which ones it must not answer, and proving it.",
    build: "A tool-calling agent grounded in Anthropic’s public docs (pgvector RAG, a live status-page check, mocked account and pricing lookups) that proposes a category, a cited draft, and two confidence signals. A deterministic router, not the model, makes the call. On top: a hand-labeled evaluation harness, an independent checker on a second model family that can only escalate, and a researcher → writer split where code verifies every citation. A review queue, a dashboard, and a public intro site with the full results sit over all of it.",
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
    problem: 'Most international students file as nonresidents, which means different forms and rules from US residents. The right answer depends on visa type, days in the country, home country, tax treaty, and type of income. Even students with no income usually have to send in Form 8843. Some also had Social Security and Medicare tax withheld that they never owed, and getting it back takes a separate claim.',
    build: 'A web app that turns the papers a filer already has, such as a W-2, passport, and I-94, into completed federal and New York forms, ready to sign and mail. It has three screens: Documents, Details, and Forms. AI only sorts the text of a document into fields; plain Python does all the tax math. It fills 14 official forms, including Form 1040-NR, Form 8843, the Social Security refund claim, and New York’s IT-203.',
    impact: [
      'The language model only reads documents. Plain Python computes every figure, across 14 federal and New York forms and 65 tax treaties',
      'A typical student answers 6 to 8 questions. Most personal details and every W-2 and 1042-S amount come from the papers, and can be corrected before anything is calculated',
      'Every box on a W-2, 1042-S, and 1099 is read a second time without AI. On 146 difficult test documents, values read correctly rose from 96.4% to 99.8%',
      'Identity numbers are masked before any text reaches the model, and finished forms are encrypted and deleted after 24 hours',
      '944 automated tests, with eight full returns checked against hand-worked values',
      'Status: a working prototype. All test documents were computer-made, and real-world samples come next',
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
    role: 'Product Manager & Developer (capstone)',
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
    group: 'AI',
    items: ['AI agents', 'Tool calling', 'Multi-agent systems', 'RAG', 'MCP', 'LLM evals', 'LLM-as-judge', 'LangGraph', 'LangChain', 'Prompt engineering', 'Structured outputs', 'Vector search (pgvector)', 'Guardrails', 'Prompt-injection defense'],
  },
  {
    group: 'Engineering',
    items: ['Python', 'TypeScript', 'SQL', 'FastAPI', 'Node.js', 'Next.js', 'React', 'REST APIs', 'Postgres', 'Supabase', 'Pytest', 'CI/CD (GitHub Actions)', 'Docker', 'Kubernetes', 'AWS (Lambda, EC2, S3, RDS, SQS)', 'Terraform', 'Vertex AI', 'Git'],
  },
  {
    group: 'Tools and data',
    items: ['Claude Code', 'Langfuse', 'Braintrust', 'Observability (tracing, audit logs)', 'OCR', 'Pandas', 'A/B testing'],
  },
  {
    group: 'Product engineering',
    items: ['Customer discovery interviews', 'Scoping to the smallest version that ships', 'Writing specs'],
  },
] as const;
