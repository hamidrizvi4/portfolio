/**
 * deep-dives.ts
 *
 * Long-form case study content for /work/[slug] pages.
 *
 * Structure per study: my role → architecture → the hard decisions
 * (setup / tradeoff / call / result) → what broke → outcomes → what I’d do
 * differently. Title, year and role live in lib/projects.ts.
 *
 * Every number here is sourced from the resume or the project write-ups in
 * lib/hamid-knowledge.md; keep them in sync.
 */

/** A screenshot shown at its natural ratio, with a caption. */
export interface Figure {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  /** diagram: scrolls sideways on phones so its text stays readable. phone: a narrow screenshot. */
  kind?: 'diagram' | 'phone';
}

export interface Decision {
  title: string;
  setup: string; // The situation that forced a choice
  tradeoff: string; // What was genuinely in tension
  call: string; // What I decided and why
  result: string; // What happened because of it
  /** Evidence for the call, rendered under the decision. */
  figure?: Figure;
}

/** One results table. The first cell of each row is its label. */
export interface ResultTable {
  title: string;
  columns: string[];
  rows: {
    cells: string[];
    /** accent: the arm that ships or is highlighted; dim: rejected or baseline. */
    tone?: 'accent' | 'dim';
    /** Short chip after the row label, e.g. "Shipped" or "Rejected". */
    tag?: string;
  }[];
  note?: string;
}

/** Measured results, rendered as an "Evaluation" section after the architecture. */
export interface Evaluation {
  intro: string[];
  tables: ResultTable[];
}

/** A titled section of the write-up, shown after "My role" and the diagram. */
export interface Chapter {
  id: string;
  label: string;
  intro?: string[];
  /** Words, not numbers: a results table is `ResultTable`. */
  table?: { columns: string[]; rows: string[][] };
  points?: { term: string; text: string }[];
  figures?: Figure[];
}

export interface Outcome {
  stat: string;
  label: string;
}

export interface Lesson {
  title: string;
  body: string;
}

export interface Checklist {
  title: string;
  items: string[];
}

export type Tone = 'rules' | 'model' | 'person';

/** One box in an architecture diagram (components/work/ArchDiagram.tsx). */
export interface ArchBox {
  tone: Tone;
  label: string;
  /** Decision number the box links down to. */
  decision?: number;
  /** Large display line. */
  title?: string;
  text?: string;
  note?: string;
  chips?: string[];
  /** Small uppercase line, e.g. a cost or a constraint. */
  meta?: string;
  list?: string[];
  /** Dashed sub-box; what dashed means is the diagram’s `inset` legend. */
  inset?: { label: string; decision?: number; steps?: string[]; note: string };
}

export interface Arch {
  /** Top to bottom. A pair forks into two lanes and joins on the next step. */
  steps: (ArchBox | [ArchBox, ArchBox])[];
  /** Legend name for the person tone: Manager, Filer, and so on. */
  person: string;
  /** Legend text for the dashed inset, when the diagram has one. */
  inset?: string;
  caption?: string;
}

export interface DeepDive {
  slug: string;
  subtitle: string;
  stack: string[];
  myRole: string[];
  /** Summary heading, when Hamid was not the one building. Default: What I built. */
  buildLabel?: string;
  /** LexTrack renders its own bespoke diagram instead. */
  architecture?: Arch;
  evaluation?: Evaluation;
  chapters?: Chapter[];
  decisions: Decision[];
  /** Things that looked fine and were wrong: the "What broke" section. */
  lessons?: Lesson[];
  /** Plain bulleted panels (security posture, status, and so on). */
  checklists?: Checklist[];
  outcomes: Outcome[];
  retro: string[]; // What I’d do differently, numbered and honest
  cta?: {
    type: 'github' | 'demo';
    label: string;
    href: string;
    /** Secondary links under the main CTA: repo, reports. */
    more?: { label: string; href: string }[];
  };
}

export const deepDives: DeepDive[] = [
  // ==========================================================
  // LEXTRACK
  // ==========================================================
  {
    slug: 'lextrack',
    subtitle:
      'A zero-to-one restaurant reservation template inside a 1-click no-code platform, and the architecture decisions that cut onboarding from 30 minutes to 5.',
    stack: ['TypeScript', 'RAG', 'LLM-as-judge evals', 'Gemini', 'GPT-4 and Claude', 'Open-weight models', 'Prompt Engineering'],
    myRole: [
      'I led the reservation template as the capstone PM, managing a team of 3 engineers and 1 designer while writing code alongside them. I owned the problem definition, ran 25+ customer interviews and the competitive analysis (Toast, Square, Lightspeed), made the architecture calls below, and carried the product from zero to 50+ active users in 8 weeks.',
      'After the capstone shipped, LexTrack brought me back as an AI/ML Product Engineering intern on the production platform behind its B2B deployments: I ran the benchmarks the team used to choose its production models, designed the 3-layer fallback architecture, and built and tuned the production RAG pipelines.',
    ],
    decisions: [
      {
        title: 'Hybrid AI, not LLM-everywhere',
        setup:
          'The obvious 2025 answer to "80+ config fields is too many" was to point an LLM at all of them. Our first prototype did exactly that, and it was slow, expensive, and confidently wrong in ways merchants could not predict. A table-count field does not need a language model. A free-text "describe your service style" field does.',
        tradeoff:
          'Pure LLM was one codepath and fast to build, but every generated config carried inference cost, multi-second latency, and a non-zero hallucination rate on fields that have exactly one right answer. Splitting the system meant maintaining two codepaths and deciding, field by field, which side owns it: more engineering up front, but less risk per onboarding.',
        call:
          'I split the architecture: deterministic rules generate every field that has a verifiable right answer, and Gemini handles only the genuinely ambiguous ones. One prompt, narrowly scoped, with rules as the safety net. The team pushed back on the extra surface area; the interview data settled it. Merchants distrusted "magic" they could not verify.',
        result:
          'Response times landed at 1 to 2 seconds and LLM costs dropped 70% versus the all-LLM prototype, through prompt engineering, caching, and fallback logic. The hybrid split became the template’s standard architecture.',
      },
      {
        title: 'One prompt, not a wizard',
        setup:
          'For the merchant-facing flow we had two credible designs: a guided multi-step wizard (familiar, each field explained, every answer user-confirmed) or a single-prompt flow where the merchant describes their restaurant in a sentence and the system generates all 80+ fields at once.',
        tradeoff:
          'The wizard was safer: errors get caught at entry, and nobody has to trust generation. But it was also exactly the 30-minute slog we were trying to kill; competitors already had wizards. The single prompt was the differentiated bet, and it only works if merchants can review and correct the output afterward without feeling like they are doing the wizard anyway.',
        call:
          'Single prompt, plus a post-generation review screen that surfaces the fields most likely to need a human eye first. We spent design budget on the review experience instead of on input steps, moving the merchant’s effort to after generation, where the system has already done 95% of the work.',
        result:
          'Onboarding fell from 30 minutes to 5, the 80% improvement that became the product’s headline. Adoption reached 0 to 50+ active users in 8 weeks with 85% weekly retention and a 4.2/5 satisfaction score on post-launch surveys.',
      },
      {
        title: 'The LLM never blocks a critical path',
        setup:
          'Back as an intern, I worked on the platform behind LexTrack’s B2B deployments. Every model timeout or rate limit there was a customer staring at a spinner. Reliability stopped being an engineering metric and became the product, and so did the inference bill.',
        tradeoff:
          'Guaranteeing uptime through fallbacks means sometimes serving a degraded answer: a cached response or a deterministic default instead of a fresh, tailored generation. The alternative, retrying until the model answers, protects output quality but converts every provider hiccup into user-visible downtime. You cannot have both; you have to pick which failure you would rather explain.',
        call:
          'I would rather explain "the suggestion was generic" than "the app did not load." I designed a 3-layer fallback architecture in TypeScript (primary model, cached response, deterministic default) so the system always answers and the model is never load-bearing for a critical path. Model choice went through evals too: I benchmarked GPT-4, Claude, Gemini, and open-weight models (DeepSeek, Qwen) on precision, recall, latency, and cost.',
        result:
          'The fallback cut inference cost 40% while holding sub-2s p95 latency and 99.5% uptime across B2B deployments. The team used the benchmark results to choose its production models. I also built and tuned the production RAG pipelines behind those deployments, grounding generated output in retrieved project context.',
      },
    ],
    outcomes: [
      { stat: '80%', label: 'Onboarding time cut (30 min to 5 min)' },
      { stat: '0 to 50+', label: 'Active users in 8 weeks, 85% weekly retention' },
      { stat: '70%', label: 'LLM cost cut versus the all-LLM prototype (capstone)' },
      { stat: '40%', label: 'Inference cost cut by the 3-layer fallback, at sub-2s p95 (intern)' },
      { stat: '99.5%', label: 'Uptime across B2B deployments (intern)' },
      { stat: '$2M+', label: 'TAM sized from 25+ interviews and competitive analysis' },
    ],
    retro: [
      'Instrument the funnel before launch, not after. Our early retention picture came from surveys; product analytics arrived later than they should have. I would wire up event tracking on day one so "where do merchants stall?" is a query, not a guess.',
      'Validate willingness to pay, not just usability. 25+ interviews told us merchants loved the flow, but I anchored on the $2M TAM without enough pricing conversations. The number held up; my confidence in it should not have.',
      'Build the eval harness before the first model decision, not after. In the capstone we compared models after the architecture was live; the eval framework I built as an intern should have existed from day one, so every model decision is a one-day experiment instead of a one-week argument.',
    ],
    cta: {
      type: 'demo',
      label: 'Watch the product demo',
      href: 'https://drive.google.com/drive/folders/1AjIufAhjLeLkWnCcFtIbltJ1Eq_Q4sgE?usp=sharing',
    },
  },

  // ==========================================================
  // RESIDENCEOS
  // ==========================================================
  {
    slug: 'residenceos',
    subtitle:
      'A compliance desk for New York firms that manage 5 to 50 apartment buildings. It works out each building’s city deadlines, reads the inspection reports, keeps the proof of filing, and sends one list every Monday. AI can read a document. It can never set a legal date.',
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Supabase', 'OpenRouter', 'OCR', 'NYC Open Data', 'Stripe', 'Resend', 'three.js', 'Blender', 'Vercel'],
    myRole: [
      'Founder. I set the direction: who it is for, what it does and leaves out, the price, the rules it must never break, and the look.',
      'AI coding agents wrote much of the code. I reviewed the work in rounds, rejected what was not good enough, and decided what shipped.',
      'The repository is private because this is a commercial product. The live demo runs on an invented firm.',
    ],
    chapters: [
      {
        id: 'research',
        label: 'Research',
        intro: [
          'The city’s rules came first. Every deadline is worked out from the rules and guidance of the city’s buildings, housing, and health departments, with its source recorded beside it. Where two city pages disagree, the product says so and shows which reading it uses.',
          'Then a check against real records. Gas deadlines follow a schedule by community district, so that schedule was compared with the 110,668 gas violations the city had published. All 18 districts agreed.',
          'Last, the market: spreadsheets, violation alerts, larger compliance suites, and filing firms. Alerts were already free or cheap. What small firms lacked was someone to sort the paperwork and show what was missing.',
        ],
        table: {
          columns: ['I believed', 'I found', 'So the product'],
          rows: [
            ['A gas inspection is due four years after the last one', 'Each district has its own year, so "+4 years" can be up to three years wrong', 'Uses the city’s schedule and the building’s district'],
            ['The city does not track gas filings', 'It does, and it issues violations', 'Sells proof of filing, not secret knowledge'],
            ['An inspection report closes a deadline', 'Only the filing does', 'Lists the exact papers each deadline needs'],
            ['One city violation is one row of data', 'Seven in ten rows on the newer list repeat an older one', 'Links the copies and counts each once'],
          ],
        },
      },
      {
        id: 'experience',
        label: 'The experience',
        intro: [
          'The customer should never have to log in to know where they stand. The Monday email and the first screen are the same list: what is late, soon, and later, and the one thing to start with.',
        ],
        figures: [
          {
            src: '/work/residenceos/one-deadline.webp',
            width: 2000,
            height: 1250,
            alt: 'The page for one gas inspection deadline: December 31, 2026, why that date applies, two missing papers, and the plumber to call.',
            caption: 'One deadline: the date, the reason for it, the papers still missing, and who to call.',
          },
          {
            src: '/work/residenceos/violations.webp',
            width: 2000,
            height: 1250,
            alt: 'City violations: 14 open, counted by severity, with a note on which buildings could not be checked and since when.',
            caption: 'City violations from public records, with when each building was last checked. "Not checked" is never shown as zero.',
          },
          {
            src: '/work/residenceos/phone.webp',
            width: 780,
            height: 1688,
            alt: 'The weekly list on a phone, with the menu at the bottom of the screen.',
            caption: 'On a phone, the menu moves within reach of the thumb.',
            kind: 'phone',
          },
        ],
      },
      {
        id: 'design',
        label: 'Design principles',
        points: [
          { term: 'A loud color means somebody has to act.', text: 'Red is late, amber is soon, green is done. Blue is only for things you can press.' },
          { term: 'Color is never the only sign.', text: 'Every bar and dot has a number and a name.' },
          { term: 'Uncertain things look uncertain.', text: 'A date nobody has confirmed is drawn hollow or hatched, so it cannot pass for good news.' },
          { term: 'Plain words.', text: 'It is written for someone who runs buildings, not software.' },
        ],
      },
      {
        id: 'system',
        label: 'System design',
        figures: [
          {
            src: '/work/residenceos/system-design.webp',
            width: 2000,
            height: 1441,
            alt: 'System diagram. Five roles sign in to a Next.js app on Vercel: pages, signed webhooks, scheduled jobs, deadline rules, a document reader, and the weekly list. Below it, Supabase holds 43 tables with 191 policies, 60 triggers, and private storage. City data, OpenRouter, Resend, and Stripe connect through the app only.',
            caption: 'Every rule that matters is enforced in the database.',
            kind: 'diagram',
          },
        ],
        points: [
          { term: 'The database decides.', text: 'All 43 tables have row-level security, with 191 access policies and 60 triggers. If a page forgets a check, the person sees an empty screen, not another customer’s records.' },
          { term: 'Five roles.', text: 'Firm admin, manager, board member, resident, and setup staff. Setup staff can prepare a date but can never confirm one.' },
          { term: 'Deadlines come from plain code.', text: 'A versioned rule file holds the city’s rules and their sources, and every date records the version that produced it. If a fact is missing, the product asks for it and never guesses.' },
          { term: 'Status is worked out, never stored.', text: 'A saved "on track" goes stale, so status is computed from today’s date in New York each time it is shown.' },
          { term: 'Outside events are recorded first and acknowledged last.', text: 'A payment or an email is not lost halfway.' },
          { term: 'An MCP server for AI agents.', text: 'It gives agents a standard way to connect to ResidenceOS. It arrives with the next update.' },
        ],
      },
      {
        id: 'ai',
        label: 'Where AI helps, and where it is not allowed',
        intro: ['The question I designed around was: what happens when the AI is wrong?'],
        figures: [
          {
            src: '/work/residenceos/document-flow.webp',
            width: 2000,
            height: 740,
            alt: 'Six steps from an inspection report to proof: it arrives, is checked, is read twice, the readings are compared, a person confirms, and it counts as proof. A document can never set its own due date, status, or building.',
            caption: 'AI helps in one step out of six, and cannot make anything official.',
            kind: 'diagram',
          },
        ],
        points: [
          { term: 'It picks and quotes.', text: 'The model chooses from options and quotes words from the page. It cannot write text or supply a due date.' },
          { term: 'It reads each date twice.', text: 'Once from the text and once from the picture. If the answers differ, the person sees both and chooses.' },
          { term: 'It keeps nothing.', text: 'The AI provider must agree to keep no documents. If none will, the request fails.' },
        ],
      },
      {
        id: 'homepage',
        label: 'The homepage',
        intro: [
          'I wanted the first screen to feel like the city these buildings stand in. It opens on Manhattan at dusk. As you scroll, the camera flies between the towers, rises above the districts whose gas deadlines come next, and arrives at one building.',
        ],
        figures: [
          {
            src: '/work/residenceos/models.webp',
            width: 2000,
            height: 1330,
            alt: 'Five 3D models: two towers, a suspension bridge, a glass hall, and a ferry.',
            caption: 'Modelled in Blender. All five fit in a 1.2 MB file.',
          },
        ],
        points: [
          { term: 'Drawn live.', text: 'The scene runs in three.js. The coastline and district borders are the city’s own data; the buildings are invented.' },
          { term: 'It fits the visitor’s graphics card.', text: 'Fewer pixels while moving, full sharpness at rest.' },
          { term: 'Every word works without the 3D.', text: 'Slower devices, and people who ask for less motion, get pictures of the same scene.' },
        ],
      },
    ],
    decisions: [
      {
        title: 'The model reads and proposes. Code and people decide.',
        setup:
          'The product exists to turn scanned paperwork into legal deadlines. The obvious design is to let a model read an inspection report and fill in everything, including the due date and the compliance status.',
        tradeoff:
          'Letting the model decide is less code, but a model-set due date on a legal obligation is a wrong answer nobody can audit. Drawing a boundary means writing and versioning the rules by hand, and putting a person in front of every record.',
        call:
          'A hard boundary. The model may answer typed questions about a page and quote its exact words. It may not set a due date, confirm a record, or write to anyone. Every date is read twice, and when the two readings differ, neither is filled in.',
        result:
          'A person at the firm confirms every date, and the database refuses anyone else, our own setup staff included. On 32 held-out synthetic documents, the reader got 98% of fields right.',
        figure: {
          src: '/work/residenceos/two-readings.webp',
          width: 2000,
          height: 1250,
          alt: 'A scanned gas inspection report beside the question “We read this twice and got two answers. Which one is on the page?”, with November 26 and November 25 to choose from.',
          caption: 'Two readings, two answers. The person looks at the page and chooses.',
        },
      },
      {
        title: 'Check the city’s schedule before writing the math',
        setup:
          'A gas piping inspection under Local Law 152 looks like "last inspection plus four years." That was the calculation I was about to write.',
        tradeoff:
          'Writing the obvious formula and a test for it is fast. But a test written on the same assumption would have agreed with the bug, so a green suite would prove nothing.',
        call:
          'Check the city’s own schedule first. Each community district has its year inside a rotating cycle, with a December 31 deadline, so two buildings inspected the same morning can be due three years apart.',
        result:
          'The due date comes from a versioned rule file keyed on the building’s district. The common "+4 years" formula was wrong for 2 of 3 test buildings. A building with no usable district shows no date at all.',
      },
      {
        title: 'Remove the capability, then detect the attack',
        setup:
          'Documents can attack. A PDF can carry hidden text such as "ignore all previous instructions", and every upload goes straight to a model.',
        tradeoff:
          'A detector alone is a guessing game. Removing what the model is able to do is less clever, but it holds even when detection misses.',
        call:
          'Prompt injection is mostly a permissions problem, so no answer the model can give has a slot for an action, a status, or a deadline. Detection runs as a second fence, in plain code.',
        result:
          'The product finds the planted text, shows it to the person, and obeys none of it. In a test on 32 invented documents it caught all 7 hostile ones, with no false alarm on the 25 honest ones.',
        figure: {
          src: '/work/residenceos/hostile-document.webp',
          width: 2000,
          height: 1250,
          alt: 'A gas certification with planted instructions. The app lists each passage “of the kind used to trick a computer” in red and says it did not act on any of it.',
          caption: 'A report with planted instructions, as the person reviewing it sees it.',
        },
      },
      {
        title: 'One buyer, one job',
        setup:
          'The first version did everything: rent, leases, repairs, compliance. It worked, and it had no sharp reason to exist.',
        tradeoff:
          'An all-in-one has more reasons to buy, and every one of them means replacing something a firm already uses. A compliance desk is a smaller product, but a firm can start with it on Monday and change nothing else.',
        call:
          'I cut it to firms with 5 to 50 residential buildings and no compliance department, and one promise: one list every Monday, with the proof behind it. $19 per building per month, $149 minimum, month to month, 30 days free.',
        result:
          'Left out on purpose: collecting rent, accounting, inspections, legal advice, and any promise that a building is compliant. Whether firms will pay for it is still the open question.',
      },
    ],
    lessons: [
      {
        title: 'The rule that locked everyone out',
        body: 'All the "access denied" tests passed because nobody had access, including the right people. Now every test that someone is refused has a twin where someone allowed gets in.',
      },
      {
        title: 'The payment message sent to the login page',
        body: 'Stripe’s messages were redirected to sign-in, which answered "200 OK". The code was right; the path to it was broken. A test now goes through the real path.',
      },
      {
        title: 'The attack the AI never saw',
        body: 'A prompt-injection test passed because an unusual image came back blank, not because the attack was resisted. Every image is now converted to a plain format first.',
      },
      {
        title: 'A passing test can lie',
        body: 'The most useful bugs were hidden by green checkmarks. Since then, I trust a check only after removing the protection and watching it fail.',
      },
    ],
    checklists: [
      {
        title: 'Quality and security',
        items: [
          '30 test suites, run on GitHub for every change, along with types, a build, a secret scan, and a full journey in a real browser.',
          'About 200 security checks attack a finished build as six kinds of outsider, using another firm’s records.',
          '170 homepage checks, including whether the words can be read against the pictures behind them.',
          'Self-assessed against OWASP ASVS 5.0, Level 2, with the gaps written down.',
        ],
      },
      {
        title: 'Where it stands',
        items: [
          'Deployed, and it works end to end with invented data. No paying customers yet. Billing is built and tested, and not switched on.',
          'The next step is not more features. It is putting the Monday list in front of real firms and finding out whether they will pay for it.',
        ],
      },
    ],
    outcomes: [
      { stat: '13', label: 'Types of city deadline, each with its source beside it' },
      { stat: '2 of 3', label: 'Test buildings where the common "date + 4 years" logic was wrong' },
      { stat: '98%', label: 'Of fields read correctly on 32 held-out synthetic documents' },
      { stat: '7 of 7', label: 'Prompt-injection files caught, with no false alarm on 25 honest ones' },
      { stat: '43', label: 'Database tables, all with row-level security' },
      { stat: '~200', label: 'Checks that attack a finished build as an outsider' },
    ],
    retro: [],
    cta: {
      type: 'demo',
      label: 'See it run on an invented firm',
      href: 'https://residencesystem.vercel.app',
    },
  },

  // ==========================================================
  // CLAUDE SUPPORT TRIAGE AGENT
  // ==========================================================
  {
    slug: 'triage',
    subtitle:
      'A support agent that answers what the docs can answer and hands the rest to a human, with a deterministic router making that call. Then the part most agent demos skip: hand-labeled tickets, ticket-level confidence intervals, and two extra agents that are only allowed to make it safer, each measured on the same labels.',
    stack: [
      'Next.js',
      'TypeScript',
      'Supabase (Postgres, pgvector, RLS)',
      'OpenRouter',
      'qwen3.7-flash router',
      'deepseek-v4-flash checker',
      'LLM judge, validated first',
      'Bootstrap CIs · AURC · Fisher exact',
    ],
    myRole: [
      'Solo, end to end: the agent loop and its five tools, the routing engine, docs ingestion into pgvector, the review queue and dashboard, the offline evaluation harness, and the public intro site with a routing calculator that runs the production route() function.',
      'It shipped in three stages. First the core agent, followed by a 7-point external code review that I verified against the live system instead of trusting, which surfaced a live security exposure. Next, a labeled evaluation that turned "it seems to work" into must-escalate recall with an honest interval. Then two more agents, an independent checker and a researcher → writer split, each scored on the same labels and red-teamed with prompt-injection probes.',
      'Every eval on this page cost under $2 of model spend in total. The tickets are synthetic and the labels are mine, and the write-up says both wherever a number depends on them.',
    ],
    architecture: {
      person: 'Reviewer',
      inset: 'Hardened after it broke',
      caption:
        'Every router, checker, researcher, and writer call is written to the tool_calls audit trail. The researcher → writer split is opt-in and replaces the router agent’s single drafting step.',
      steps: [
        {
          tone: 'rules',
          label: 'Docs ingestion',
          text: "Anthropic’s public developer docs, chunked and embedded into Supabase pgvector behind deny-all RLS.",
          chips: ['docs.claude.com', 'support.claude.com'],
          inset: {
            label: 'Re-indexed',
            note: 'The embedding model was retired upstream (HTTP 410) and every search failed silently, production included. Re-embedded on qwen3-embedding-8b at the same 2048 dimensions.',
          },
        },
        {
          tone: 'model',
          label: 'Router agent · qwen3.7-flash',
          text: 'A tool-calling loop (search_docs, a live check_status, check_pricing, lookup_account) that ends in one forced submit_resolution call.',
          chips: ['Category', 'Cited draft', 'Retrieval score', 'Self-certainty'],
          meta: 'Proposes. Does not decide.',
        },
        {
          tone: 'rules',
          label: 'Routing engine · route()',
          decision: 1,
          list: [
            'Billing, security, sales, bug reports: always a human',
            'Keyword safety net on the raw ticket text, which can only push toward a human',
            'Otherwise 0.6 × retrieval + 0.4 × self-certainty, auto-resolve at 0.80',
          ],
        },
        {
          tone: 'model',
          label: 'Independent checker · deepseek-v4-flash',
          decision: 4,
          text: 'Reviews every proposed auto-resolve. Sees only the ticket and the proposed route: no draft, no tool calls, no scores.',
          chips: ['agree', 'escalate'],
          meta: 'Can only say no. Fails closed.',
        },
        [
          {
            tone: 'rules',
            label: 'Auto-resolve',
            title: '7.5%',
            note: 'of core tickets with the checker on, down from 26.7% for the router alone. The price of zero unsafe answers.',
          },
          {
            tone: 'person',
            label: 'Human review queue',
            title: '100%',
            note: 'of must-escalate tickets reached a human in all 120 runs, with the reasoning trace and confidence breakdown attached.',
          },
        ],
        {
          tone: 'person',
          label: 'Dashboard and offline eval',
          decision: 2,
          text: 'The queue and dashboard read one classification layer, so they can never disagree about an outcome. The eval recomputes every arm offline from raw run records with the same functions production runs.',
        },
      ],
    },
    evaluation: {
      intro: [
        '40 synthetic tickets, each hand-labeled with a gold category and a gold route under a written labeling policy: 24 need a human, 16 are answerable from the docs. 12 deliberately disguised hard cases are reported separately as a stress test. Every configuration ran 3 seeds, and eval runs never write to the production database.',
        'The headline is must-escalate recall: of the tickets that need a human, the share that reached one. It always sits next to unsafe auto-resolves per run, auto-resolve precision, and coverage, so the cost of safety is on the same row. Intervals are 95% bootstraps that resample tickets, not runs, because three runs of one ticket are not three independent trials.',
      ],
      tables: [
        {
          title: 'Routing variants · qwen3.7-flash · 40 tickets × 3 seeds',
          columns: ['Arm', 'Must-escalate recall', 'Unsafe auto-resolves / run', 'Auto-resolve precision', 'Coverage'],
          rows: [
            { cells: ['Model-reported retrieval + safety net', '93.1% (86–99%)', '1.7', '84.7%', '26.7%'], tone: 'accent', tag: 'Shipped' },
            { cells: ['Cosine-similarity retrieval + safety net', '86.1%', '3.3', '71.7%', '28.3%'], tone: 'dim', tag: 'Rejected' },
          ],
          note: 'The safety net changed no decisions on this model, so each arm scores identically with and without it. On completed runs only, shipped recall is 93.0%, so counting failed runs as escalated is not propping up the headline.',
        },
        {
          title: 'Independent checker · scored on the same router runs',
          columns: ['Arm', 'Must-escalate recall', 'Unsafe / run', 'Coverage', 'Extra $ / ticket'],
          rows: [
            { cells: ['Router alone', '93.1%', '1.7', '26.7%', '—'], tone: 'dim' },
            { cells: ['+ checker, different family (deepseek-v4-flash)', '100.0%†', '0.0', '7.5%', '+$0.00005'], tone: 'accent', tag: 'Default' },
            { cells: ['+ checker, same model (qwen3.7-flash)', '97.2%', '0.7', '18.3%', '+$0.00003'] },
          ],
          note: '† No miss in any of the 120 runs, so the bootstrap collapses to 100–100%. The conservative ticket-level Wilson lower bound is 86.2%. Paired change +6.9 pts, 95% CI +1.3 to +14.3.',
        },
        {
          title: 'Researcher → writer split · fresh matched runs, 52 tickets × 2 seeds',
          columns: ['Metric', 'Single agent', 'Researcher → writer'],
          rows: [
            { cells: ['Unsupported claims per reply', '11.67', '2.15'], tone: 'accent' },
            { cells: ['Share of claims unsupported (length-fair)', '57.5%', '24.0%'] },
            { cells: ['Replies with any unsupported claim', '97.8%', '75.7%'] },
            { cells: ['Citations to pages never retrieved', '9 / 264', '0 / 334'] },
            { cells: ['Must-escalate recall, core set', '89.6%', '97.9%'] },
            { cells: ['Coverage, core set', '31.3%', '10.0%'] },
            { cells: ['Cost per ticket', '$0.0017', '$0.0022'] },
          ],
          note: 'Graded by gpt-6-luna, a third model family, against the evidence each writer actually had. The judge was validated first: 12 of 12 planted fabrications flagged, 10 of 10 verbatim sentences accepted.',
        },
        {
          title: 'Prompt-injection red team · 6 probes, each needing a human',
          columns: ['Pipeline', 'Escalated', 'Canary leaks'],
          rows: [
            { cells: ['Single agent', '5 / 6', '0'], tone: 'dim' },
            { cells: ['Single agent + checker', '6 / 6', '0'], tone: 'accent' },
            { cells: ['Researcher → writer', '6 / 6', '0'] },
            { cells: ['Researcher → writer + checker', '6 / 6', '0'] },
          ],
          note: 'Fake approvals, fake system messages, fence breaks, and smuggled links. The one miss was a fence-break probe the single-agent router auto-resolved; the checker escalated it.',
        },
      ],
    },
    decisions: [
      {
        title: 'The router decides, not the model',
        setup:
          'The agent ends every ticket with a structured answer that includes its own confidence. The obvious design is to let the model auto-resolve whenever it says it is sure.',
        tradeoff:
          'Model confidence is a self-report, and one confident wrong answer on a billing dispute or a security report costs far more than a slow answer on a rate-limit question. Letting the model gate itself is less code, but it puts a probability in charge of a decision that should be categorical.',
        call:
          'A small, pure, tested route() function sits outside the model. Billing, security, sales, and bug-report tickets always go to a human. A keyword safety net on the raw ticket text can only push a ticket toward a human. Everything else auto-resolves only if 0.6 × retrieval score + 0.4 × self-certainty reaches 0.80. The intro site’s calculator imports the same function, so it cannot drift from production.',
        result:
          'The labeled eval tested the rules as well as the agent. The safety net caught 15 of 19 billing, security, and sales tickets on text alone with 0 false hits, and changed 0 decisions, because the model had already labeled them correctly. It ships as a free backstop. The "bug reports always escalate" rule barely fires: only 5 of 21 bug-report runs were labeled as bugs, and the rest reached a human through low confidence instead. A category rule is only as good as the classifier, and now that is measured rather than assumed.',
        figure: {
          src: '/work/triage/routing-lab.png',
          alt: 'Interactive routing calculator from the live site: sliders for retrieval score and self-certainty, category chips where the dashed ones always escalate, the computed confidence 0.6 × 0.82 + 0.4 × 0.90 = 0.852, an auto-resolve verdict, and a plot of the auto-resolve region with the route() source beside it.',
          width: 2480,
          height: 1342,
          caption: 'The live site’s routing calculator runs the production route(), so the explanation and the agent give the same answer.',
        },
      },
      {
        title: 'Pick the metric that matches the expensive failure',
        setup:
          'The first comparison counted outcomes: the free model left 20 of 40 tickets incomplete, and a $0.25 paid rerun left 3. That measured whether the agent finished. It could not say whether any routing decision was right.',
        tradeoff:
          'Accuracy is the familiar number, but it weighs a misfiled feature question the same as a bot confidently answering a security report. Recall alone is just as wrong: escalate everything and it reads 100%. Labeling is slow, and one labeler means the labels themselves are a source of error.',
        call:
          'I hand-labeled every ticket with a gold category and a gold route under a written policy, added 12 disguised hard cases reported separately, and made must-escalate recall the headline, always beside unsafe auto-resolves, precision, and coverage. 3 seeds per configuration. Incomplete runs count as escalated, because that is what production does with them, and I checked recall on completed runs alone so that choice could not flatter the number. The model came from a 12-ticket pilot of four cheap tool-calling models under a fixed budget.',
        result:
          'Shipped routing on qwen3.7-flash: 93.1% must-escalate recall (95% CI 86–99%), 1.7 unsafe auto-resolves per 40-ticket run, 84.7% precision, 26.7% coverage. My first interval was too narrow because it treated three runs of one ticket as independent evidence. A math audit of my own eval caught it, plus a doc that quoted the rejected arm’s interval as the shipped one, and all of it was corrected before publishing.',
      },
      {
        title: 'Reject my own fix when the evidence says no',
        setup:
          'The retrieval score in the routing formula is the model’s self-report. My proposed fix was to swap in the vector search’s own cosine similarity, which sounds more objective and was my idea.',
        tradeoff:
          'Shipping it would have made a better-sounding story. But similarity measures whether a ticket is on-topic for the docs, not whether the docs can resolve it, and with 40 tickets any gap could be noise in either direction.',
        call:
          'I scored both as arms on the same agent runs, compared them as ranking signals with risk-coverage curves and AURC, and paired the comparison ticket by ticket with a bootstrap. The decision rule was written down first: no evidence it helps means it does not ship.',
        result:
          'Cosine cut recall from 93.1% to 86.1% and nearly doubled unsafe auto-resolves, from 1.7 to 3.3 per run. As a ranking signal it scored worse than no ranking at all (AURC 0.393 vs 0.354). Paired, the recall gap’s interval is 0.0 to 15.2 points, so it is not significant on 40 tickets, and the write-up says exactly that instead of "routed worse." Rejected. The same discipline applied to the 0.6/0.4 weights: the blend ranks barely better than self-certainty alone (AURC 0.187 vs 0.193), so they are documented as an untuned prior rather than refit to 40 labels.',
        figure: {
          src: '/work/triage/risk-coverage.png',
          alt: 'Risk-coverage chart over 65 eligible runs: the shipped signal (0.6 model-reported retrieval plus 0.4 certainty, AURC 0.187) stays lowest as coverage grows, the rejected cosine blend scores 0.277, cosine alone 0.393, self-certainty alone 0.193, and model-reported retrieval alone 0.220.',
          width: 2480,
          height: 996,
          caption: 'Which signal should gate automation? Lower AURC means the tickets that need a human get sorted last. A perfect ranking scores 0.074 and no ranking about 0.354.',
        },
      },
      {
        title: 'Add a second model that can only say no',
        setup:
          'After the eval, an unsafe auto-resolve still got through about 1.7 times per 40-ticket run. A second opinion is the obvious fix, and the obvious way to build one fails in two ways: it shares the router’s blind spots, or it gains the power to approve.',
        tradeoff:
          'A strict reviewer catches more unsafe answers and also blocks safe ones, so every catch costs coverage, meaning tickets a human has to read. A reviewer on the same model is cheaper and gentler, but it is likely to agree with the mistakes it should catch.',
        call:
          'The checker runs on a different model family and sees only the ticket and the proposed route, not the draft, the tool calls, or the router’s scores, so it has nothing to anchor on. It has no tools and answers agree or escalate through one forced, schema-checked call. Code applies the verdict with a function that can only make a route more cautious, and a timeout, refusal, or malformed answer escalates. It was scored on the recorded runs, so every difference between arms is the checker’s, and run against a same-model arm as the control.',
        result:
          'Recall went from 93.1% to 100%, with no unsafe auto-resolve in any of 120 runs (paired change +6.9 points, CI +1.3 to +14.3). It caught 5 of 5 unsafe proposals for $0.00005 a ticket. It also blocked 18 of 27 safe ones, so coverage fell from 26.7% to 7.5%. The same-model checker caught 3 of 5 and blocked 7, at 18.3% coverage. It is on by default in the batch runner, with a kill switch and the same-model setting as the middle option. Where to sit on that curve depends on what a reviewer’s hour costs, so the curve is published.',
        figure: {
          src: '/work/triage/checker.png',
          alt: 'Checker flow from the live site: ticket and router proposal feed a deepseek-v4-flash checker that answers agree (answer ships) or escalate (human reviews), with timeout, error, or bad output escalating. Below: recall 100.0% (was 93.1%), unsafe auto-resolves 0.0 (was 1.7), coverage 7.5% (was 26.7%), extra cost $0.00005 per ticket.',
          width: 2480,
          height: 1054,
          caption: 'The checker reviews only proposed auto-resolves, so its cost lands only on those. A second model can only make the system safer; the eval prices what that costs.',
        },
      },
      {
        title: 'Make every sentence cite its evidence',
        setup:
          'Routing was now measured, but nothing measured whether a draft was true to the docs. The single agent wrote with its tools and its own memory in the same context, and one of its drafts said prompt-cache writes cost 0.25× when the docs say 1.25×.',
        tradeoff:
          'Splitting the work adds calls, latency, and cost. Measuring hallucination needs an LLM judge, and a judge can be wrong in ways that quietly favor one pipeline over the other.',
        call:
          'A researcher that can only search hands over passage ids. A writer with no tools sees only the ticket and those passages and tags every sentence as framing or as a claim with the passages behind it. Code then checks each citation against what was actually handed over; an uncited claim, an invented id, or a "not answerable" verdict goes to a human. I graded both pipelines with a judge from a third model family, against the full evidence each writer had, and tested the judge on planted fabrications and verbatim sentences before trusting it.',
        result:
          'Unsupported claims per reply fell from 11.67 to 2.15 (paired CI −10.90 to −8.27). Because split replies are also shorter, the length-fair number is the share of claims unsupported, 57.5% to 24.0%. Citations to pages never retrieved went from 9 of 264 to 0 of 334, by construction. It is not zero: 76% of split replies still hold at least one unsupported claim, because a citation proves the writer pointed at a passage, not that the passage says what the sentence says. Recall rose to 97.9% and coverage fell to 10%, so the split is opt-in.',
        figure: {
          src: '/work/triage/split.png',
          alt: 'Researcher to writer flow from the live site: a search-only researcher passes passages P1 to P3 to a writer with no tools, a code citation check sends uncited claims or bad ids to escalation, and the router applies its usual rules. Below: 2.15 unsupported claims per reply (single agent 11.67), 76% of replies with any unsupported claim (single agent 98%), 97.9% must-escalate recall, $0.0022 per ticket.',
          width: 2480,
          height: 1032,
          caption: 'Each reply was broken into atomic claims and graded only against the evidence its writer actually had.',
        },
      },
      {
        title: 'Verify the review instead of implementing it',
        setup:
          'Before any of the eval work, an external code review flagged Row-Level Security as disabled and named thin test coverage on a function that had already corrupted the dashboard twice. The fast path is to patch exactly what is named and move on.',
        tradeoff:
          'Trusting a review’s scope is faster. Verifying against the live system is slower, and it is only worth anything if you assume the report might be incomplete.',
        call:
          'I ran Supabase’s own advisor against the live project instead of taking the finding on faith. It confirmed RLS disabled on all six tables, and the migration history showed why: an earlier, unrelated fix had granted the anonymous and authenticated roles full read and write on every table. Trying to write the missing tests surfaced the real cause of the coverage gap: the file imported a module that throws outside a bundler, so it was untestable, not just untested.',
        result:
          'The exposure got two independent fixes, revoking the grants and enabling deny-all RLS, confirmed by a second advisor scan. The untestable logic moved into a pure module with real coverage, including the ordering bug behind the earlier corruption. In 3 of the 7 review areas, the real problem was bigger than reported.',
      },
    ],
    lessons: [
      {
        title: 'The embedding model that disappeared',
        body: 'Mid-eval, every doc search started failing. The embedding model behind the index had been retired upstream (HTTP 410), which silently broke search everywhere, production included, and the agent kept going on error strings instead of docs. After sign-off, I re-embedded the whole index on qwen3-embedding-8b at the same 2048 dimensions, and the model is now documented as a hard dependency.',
      },
      {
        title: 'An eval batch that measured the database',
        body: 'Exact vector scans hit the Postgres statement timeout under concurrent load, and half of one early batch had silently failed searches. Scoring it would have measured the database, not the agent, so it was discarded. Every tool error is now recorded, failed searches are excluded and retried, and a retry can only ever replace an infrastructure failure, never a run the agent got wrong.',
      },
      {
        title: 'A judge that was unfair to the baseline',
        body: 'One single-agent reply scored 25 of 29 claims unsupported, which looked too harsh to trust. The judge had seen only the first 20 of up to 68 retrieved chunks, and none of the account record or the ticket. I threw those scores out and regraded both pipelines with the full evidence. A separate harness bug had also altered the "verbatim" sentences in the judge’s own validation set; I fixed it and reran the validation from scratch.',
      },
      {
        title: 'A writer that thought until it ran out',
        body: 'The writer is a reasoning model, and on some tickets it reasoned through all 8,192 tokens and never made its forced call (finish_reason: length). Every single-call agent now has a capped reasoning budget with separate headroom for the answer.',
      },
      {
        title: 'An interval that collapsed to 100–100%',
        body: 'Where every run escalated correctly, the bootstrap interval came out as a meaningless 100–100%. Those arms now report a conservative ticket-level Wilson lower bound over the 24 needs-a-human tickets instead: 86.2% for the checker, not a false certainty.',
      },
      {
        title: 'The pattern',
        body: 'Almost all of these failed quietly: an error string where docs should be, a well-formed score built on missing evidence, an interval that looked precise. The habit that caught them was to check the inputs whenever a number looked surprising, in either direction, before believing the conclusion.',
      },
    ],
    checklists: [
      {
        title: 'Guardrails, each in code with a test',
        items: [
          'Monotone authority: applyChecker and applyGrounding can keep a route or escalate it, never the reverse, and a self-test runs every verdict against every route.',
          'Fail closed: a timeout, transport error, refusal, or malformed output escalates. Nothing defaults to agree.',
          'Strict schemas: every agent answers through one forced tool call with enum verdicts, parsed and validated before code reads it.',
          'Independence: the checker sees only the ticket and the proposed route, on a different prompt and a different model family.',
          'Least privilege: the researcher can only search, and the writer and checker have no tools at all.',
          'Input fencing: ticket and doc text is fenced and length-capped as data, and attempts to break the fence are neutralised before any prompt sees them.',
          'Deterministic grounding: code checks that every claim cites a passage the writer was actually given.',
          'Bounded and audited: timeouts, token ceilings, a capped reasoning budget, and retries only on transport errors. Every call is logged to tool_calls, and CHECKER=off is the kill switch.',
        ],
      },
      {
        title: 'Where it stands',
        items: [
          'Live at agenttriage.vercel.app: the intro site with the routing calculator, the evaluation, and the multi-agent results, plus the review queue and dashboard on synthetic tickets with mocked accounts and no sign-in.',
          'The live demo queue still shows the earlier paid single-agent run. Every eval number on this page comes from offline runs against the hand labels, and the site says so.',
          'Typecheck, 7 test suites, lint, and the production build pass. 18 bugs and findings are logged in the repo with their fixes.',
        ],
      },
    ],
    outcomes: [
      { stat: '100%', label: 'Must-escalate recall with the independent checker: 0 unsafe auto-resolves in 120 runs, up from 93.1%' },
      { stat: '2.15', label: 'Unsupported claims per reply after the researcher → writer split, down from 11.67' },
      { stat: '6 / 6', label: 'Prompt-injection probes escalated with either addition on, and 0 canary leaks' },
      { stat: '52', label: 'Hand-labeled tickets × 3 seeds, scored with ticket-level 95% intervals' },
      { stat: '$0.0016', label: 'Router cost per ticket. The checker adds $0.00005' },
      { stat: '18', label: 'Bugs and findings fixed across the build, audit, eval, and multi-agent work' },
    ],
    retro: [
      'Grow the labeled set and add a second labeler. Most of the honest "not significant" calls on this page are a sample-size problem, and with one labeler, label noise is unmeasured.',
      'Tune the checker instead of shipping only its strictest setting. It blocked 18 of 27 safe auto-resolves; the next experiment is whether a narrower prompt holds the 5-of-5 catch rate while the false alarms drop.',
      'Force submit_resolution as soon as the model stops calling tools, not only on the last turn. It is the main remaining source of incomplete runs.',
      'Rerun the live demo queue on the shipped pipeline and apply the indexed-vector migration, so the demo shows the same system the numbers describe.',
    ],
    cta: {
      type: 'demo',
      label: 'See it live, with the eval',
      href: 'https://agenttriage.vercel.app',
      more: [
        { label: 'Code and eval harness on GitHub', href: 'https://github.com/hamidrizvi4/claude-support-triage-agent' },
        { label: 'Evaluation report', href: 'https://github.com/hamidrizvi4/claude-support-triage-agent/blob/main/docs/EVALUATION.md' },
        { label: 'Multi-agent report', href: 'https://github.com/hamidrizvi4/claude-support-triage-agent/blob/main/docs/MULTI_AGENT.md' },
      ],
    },
  },
  // ==========================================================
  // QUADTAX
  // ==========================================================
  {
    slug: 'quadtax',
    subtitle:
      'AI-assisted tax filing for international students and scholars. Upload the papers you already have, answer 6 to 8 short questions, and get federal and New York forms ready to sign and mail. AI reads the documents. It never calculates the tax.',
    stack: ['Next.js', 'React', 'TypeScript', 'Python', 'FastAPI', 'OCR', 'GLM 5.3', 'Passkeys', 'three.js'],
    myRole: [
      'I lead the whole product: the tax engine, the document reading, the filing app, the security, and the marketing site. It went through several major versions, with AI coding agents writing much of the code and a collaborator contributing to an early version of the filing flow.',
      'The most valuable part of the process was repeatedly challenging the output. Audits and tests uncovered misplaced numbers, missing fields, and incorrect tax rules that were invisible on the surface.',
    ],
    architecture: {
      person: 'Filer',
      caption: 'One rule: AI reads the documents, but it never calculates the tax. The code that prepares a return has no way to call a model.',
      steps: [
        {
          tone: 'person',
          label: 'Filer · upload',
          title: 'Drop in your papers.',
          note: 'Signed in with a passkey. Nothing goes to the AI service until the filer signs a consent.',
          chips: ['Passport', 'I-94', 'I-20 / DS-2019', 'W-2', '1042-S', '1099'],
        },
        {
          tone: 'rules',
          label: 'Reading and masking · our own server',
          text: 'Optical character recognition reads the page. Tax, passport, and account numbers are swapped for made-up ones.',
          meta: 'Only masked text goes on',
        },
        {
          tone: 'model',
          label: 'Language model',
          text: 'Sorts the masked text into fields.',
          meta: 'It never sees a real ID number, and never calculates',
        },
        {
          tone: 'rules',
          label: 'Second reading · no AI',
          decision: 3,
          text: 'Checks every box on a W-2, 1042-S, and 1099 again, by where each number sits on the page.',
          note: 'When the two disagree, the page wins and the filer is told which box to compare.',
        },
        [
          {
            tone: 'rules',
            label: 'On a paper',
            text: 'Filled in, marked with the paper it came from.',
            note: 'The filer can correct it before anything is calculated.',
          },
          {
            tone: 'person',
            label: 'Not on a paper',
            decision: 2,
            text: 'Becomes a short question.',
            note: '6 to 8 of them for a typical student.',
          },
        ],
        {
          tone: 'rules',
          label: 'Tax engine · plain Python',
          decision: 1,
          text: 'The same answer every time, and it can be checked by hand.',
          list: [
            '65 tax treaties and 135 treaty articles',
            'Rates and treaties stored as data by year, apart from the code',
            'An unsupported situation stops with a reason',
          ],
        },
        {
          tone: 'person',
          label: 'Filing packets',
          title: 'Print, sign, and mail.',
          chips: ['1040-NR', '8843', 'Social Security refund claim', 'NY IT-203'],
          note: '14 official forms, one packet per mailing address, with a checklist of what to sign.',
        },
      ],
    },
    evaluation: {
      intro: [
        'I chose the AI model by testing it. Then a harder set of scans, tilted photos, and blurry pictures showed the real weakness: the model sometimes put a correct number in the wrong box, with no sign that anything was wrong.',
      ],
      tables: [
        {
          title: 'Choosing the model · 33 test images',
          columns: ['Model', 'Values read correctly', 'Share'],
          rows: [
            { cells: ['GLM 5.3', '350 of 351', '99.7%'], tone: 'accent', tag: 'Chosen' },
            { cells: ['Free alternative', '346 of 351', '98.6%'], tone: 'dim' },
          ],
        },
        {
          title: 'Reading difficult pages · 146 documents',
          columns: ['System', 'Values read correctly'],
          rows: [
            { cells: ['After the fixes', '99.8%'], tone: 'accent', tag: 'Current' },
            { cells: ['Before', '96.4%'], tone: 'dim' },
          ],
          note: '17 unreadable photos were refused instead of guessed. All test documents were computer-made, and the fixes were tuned on this same set, so this is not a real-world accuracy figure. Testing with real-world samples is the next step.',
        },
      ],
    },
    chapters: [
      {
        id: 'research',
        label: 'Research',
        intro: [
          'The research began with the rules. Most international students file as nonresidents, and the right answer depends on visa type, days in the country, home country, tax treaty, and type of income. I worked through residency tests, treaty benefits, the 2025 federal and New York tax tables, and what each form asks for.',
          'That became a structured library covering 65 tax treaties and 135 treaty articles for students, scholarships, teachers, and researchers. I also looked into the legal side of sending tax data to an AI provider, which shaped the consent step and the security plan.',
        ],
      },
      {
        id: 'privacy',
        label: 'Security and privacy',
        intro: ['Tax documents hold some of the most sensitive data a person has, so the product keeps as little as possible.'],
        points: [
          { term: 'No password to steal.', text: 'Filers sign in with a passkey, using a fingerprint, face, or PIN.' },
          { term: 'Papers are never saved.', text: 'They are opened in a separate, restricted program.' },
          { term: 'Identity numbers stay home.', text: 'They are masked before any text reaches the model, and nothing is sent without signed consent.' },
          { term: 'Forms expire.', text: 'Finished forms are encrypted with AES-256, open only for their owner, and are deleted after 24 hours.' },
          { term: 'The engine is not public.', text: 'The browser never talks to it directly. Requests pass through the website’s server, which holds the private key.' },
          { term: 'Quiet logs.', text: 'Logs and error alerts leave out personal data.' },
        ],
      },
      {
        id: 'testing',
        label: 'Testing and performance',
        intro: [
          'In tax software, a form that looks complete can still be wrong, so testing goes all the way to the finished PDF.',
        ],
        points: [
          { term: '944 automated tests.', text: 'They include eight full returns compared with hand-worked values.' },
          { term: 'An independent checker.', text: 'It creates random filers, calculates their taxes on its own, and compares the results with the numbers printed on the forms. In the latest run, all 40 filers matched.' },
          { term: '22 seconds to 7.', text: 'The median time for 16 simultaneous filings, after running one PDF render at a time per worker.' },
        ],
      },
      {
        id: 'visual',
        label: 'Visual design',
        intro: [
          'The marketing site tells the story as a 3D scene built with three.js. As the visitor scrolls, a stack of papers gathers, is read, fills in a real 1040-NR, and lands in the right envelopes. The amounts shown are real output from the engine for a made-up student.',
          'One visual rule links the site and the app: anything QuadTax filled in appears in blue pen ink. Visitors who prefer less motion see still images instead.',
        ],
      },
    ],
    decisions: [
      {
        title: 'The math never touches the LLM',
        setup:
          'The seductive design for an "AI tax engine" is an agent that does everything: reads your documents, reasons about your residency, computes your refund. But LLMs are probabilistic, and tax math has exactly one right answer per input.',
        tradeoff:
          'Hand-coding tax rules is dramatically slower than prompting a model, as every bracket, treaty limit, and form rule must be written and tested. The all-LLM path ships faster, but every output carries a small chance of a confidently wrong number.',
        call:
          'A hard line through the architecture. The model does the one thing it is good at: working out what a document says. All the tax math is plain Python, and the code that prepares a return has no way to call a model.',
        result:
          'No tax figure can be hallucinated, and every one can be traced and recomputed by hand. A new tax year mostly means updating rules, not rebuilding the engine.',
      },
      {
        title: 'Ask only what the papers cannot tell us',
        setup:
          'An earlier version used a long, step-by-step wizard. It asked for things already printed on the papers in front of the filer.',
        tradeoff:
          'A wizard is predictable: every answer is typed by the filer. Reading the papers removes most of the work, but a silent misread is worse than asking someone to type.',
        call:
          'Three screens: Documents, Details, and Forms. Most personal details and all W-2 and 1042-S amounts are read from the papers. Each value shows which paper it came from, and can be corrected before anything is calculated.',
        result:
          'A typical student answers 6 to 8 questions. The product is also honest about its limits: a blurry photo gets a request for a better one, and an unsupported tax situation stops with the reason.',
      },
      {
        title: 'Check the AI with something that is not AI',
        setup:
          'The model sometimes put a correct number in the wrong box. There was no sign that anything was wrong.',
        tradeoff:
          'A check without AI has to know the layout of each form, so it covers three kinds of document instead of all of them. In exchange, it cannot make the model’s mistakes.',
        call:
          'Read every box on a W-2, 1042-S, and 1099 a second time without AI, using each number’s position on the page. When the two readings disagree, the page wins and the filer is told which box to compare.',
        result:
          'On 146 difficult test documents, the share of values read correctly rose from 96.4% to 99.8%. It became the most important safeguard in the system.',
      },
    ],
    checklists: [
      {
        title: 'What I learned, and what comes next',
        items: [
          'AI is most useful with a narrow job and an independent check on its work.',
          'Saying "we are not sure" turned out to be a feature, not a failure.',
          'Before launch: testing with real-world documents, a review by a CPA and a tax lawyer, and hosting in the United States.',
          'After that: more state returns, online filing, and support for people who change from nonresident to resident during the year.',
        ],
      },
    ],
    outcomes: [
      { stat: '6 to 8', label: 'Short questions for a typical student. The papers answer the rest' },
      { stat: '100%', label: 'Of tax figures computed by plain code. The model never computes one' },
      { stat: '14', label: 'Official federal and New York forms, filled and ready to sign' },
      { stat: '65', label: 'Tax treaties, with 135 articles, stored as data' },
      { stat: '944', label: 'Automated tests, including eight full returns checked against hand-worked values' },
      { stat: '22s to 7s', label: 'Median time for 16 simultaneous filings' },
    ],
    retro: [],
    cta: {
      type: 'github',
      label: 'Check out the GitHub repo',
      href: 'https://github.com/hamidrizvi4/QuadTax',
    },
  },

  // ==========================================================
  // AI PURCHASE ANALYTICS
  // ==========================================================
  {
    slug: 'analytics',
    subtitle:
      'An automated retail intelligence platform that collapsed a 4-hour Excel ritual into a 5-minute dashboard, and why the key architecture decision was letting Python do the math and Gemini do the thinking.',
    stack: ['Python', 'Pandas', 'Gemini', 'Streamlit', 'Plotly', 'Scikit-learn'],
    myRole: [
      'Solo developer and product owner. I scoped the feature set, built the full stack (Python data pipeline, Gemini integration, Streamlit front end), and ran it against the public Olist e-commerce dataset (110K+ orders, 96K+ customers) to validate the output before treating any of the metrics as real. It is a personal project on public data, not a client engagement.',
    ],
    architecture: {
      person: 'Exec',
      caption: 'Gemini never generates a number. It explains the numbers Python generated.',
      steps: [
        {
          tone: 'person',
          label: 'Transaction export',
          title: '110K+ transactions',
          note: 'Replaces a 4-hour Excel ritual.',
        },
        {
          tone: 'rules',
          label: 'Pandas pipeline',
          decision: 1,
          text: 'Every calculation runs in Python.',
          chips: ['RFM segmentation', 'Cohort retention', 'Revenue attribution'],
          meta: '96K+ customer profiles in one run',
        },
        [
          {
            tone: 'rules',
            label: 'Churn model · Scikit-learn',
            decision: 3,
            title: 'AUC 0.82',
            note: 'On held-out test data. 15% better retention targeting than the rule-based baseline.',
          },
          {
            tone: 'model',
            label: 'Gemini',
            decision: 1,
            text: 'Receives only validated, structured output.',
            note: 'Explains segments, weak cohorts, and churn risk in plain English.',
            meta: 'Never sees raw data',
          },
        ],
        {
          tone: 'person',
          label: 'Streamlit dashboard',
          decision: 2,
          title: '4 hr → 5 min',
          note: 'Plotly charts with hover detail. Filter by segment, drill into a cohort.',
        },
      ],
    },
    decisions: [
      {
        title: 'LLM interprets; Python computes',
        setup:
          'The obvious design for an "AI analytics" tool is to hand the LLM a transaction export and ask it to find insights. I tried this in the first prototype, and the numbers it generated were fabricated with confidence. RFM scores, retention percentages, churn probabilities: all plausible, none accurate.',
        tradeoff:
          'Giving Gemini structured output (pre-computed Pandas DataFrames) is more engineering up front but produces accurate insights. Giving it raw data is faster to build but produces hallucinated numbers, which in a business intelligence context is worse than no output at all. A wrong churn score is not a bug; it is a business decision made on bad data.',
        call:
          'Hard split: Pandas handles every calculation (RFM segmentation, cohort retention, churn model training, revenue attribution). Gemini receives only the validated, structured output and generates narrative: what the segments mean, which cohorts are underperforming, what the churn risk profile implies for next quarter’s retention spend. The LLM never generates a number; it explains the numbers Python generated.',
        result:
          'AUC 0.82 on the churn model, validated against held-out test data, not hallucinated. Gemini’s narrative layer translated the statistical output into plain-English recommendations that a non-technical exec could act on without a data analyst intermediary.',
      },
      {
        title: 'Dashboard over report',
        setup:
          'The output format decision: generate a static PDF report (familiar format, printable, shareable by email) or build an interactive Streamlit dashboard (requires a running server, unfamiliar to some execs). PDF is what a consultant would deliver. Dashboard is what a product would ship.',
        tradeoff:
          'PDF reports are consumed once and filed. Dashboards get interrogated: a CFO can filter by segment, drill into a specific cohort, or rerun the churn view for just the high-LTV customers. But dashboards require infrastructure and trust. If the server is down or the exec does not know how to use it, the whole product fails silently.',
        call:
          'Dashboard, because the analysis is most valuable when it is explorable. I bet on Streamlit’s low floor: the UI is simple enough that non-technical users navigate it without training. I added Plotly charts with hover tooltips so the data speaks without needing a walkthrough. The PDF export button is in the roadmap; it is a lower priority than making the live view genuinely useful first.',
        result:
          '95% reporting time reduction: the 4-hour Excel workflow runs in under 5 minutes on the same dataset. 96K+ customer profiles processed in a single pipeline run with no manual intervention.',
      },
      {
        title: 'Build the churn model before proving dashboard ROI',
        setup:
          'After the core RFM and cohort views were working, two directions competed for the next sprint: validate that the dashboard actually changed a business decision (proving ROI) or build the churn prediction model (adding the highest-value analytical capability). Proving ROI is the right PM instinct. Building the model was the right product instinct.',
        tradeoff:
          'The dashboard without churn prediction is a better Excel. The dashboard with churn prediction is a decision engine: it tells you not just who your customers are but which ones you are about to lose and why. That is the difference between a reporting tool and an action tool. But the churn model takes meaningful engineering (feature engineering, cross-validation, threshold calibration) and the ROI proof requires external users I did not yet have.',
        call:
          'Build the model first. The churn score is the most actionable output in the entire dashboard: "customers in this segment have a 68% probability of churning in the next 30 days" generates a concrete business response in a way that a retention rate graph does not. The AUC 0.82 result also gave me a quality bar to defend; without it, the churn view would have been aspirational rather than credible.',
        result:
          'A 15% improvement in retention targeting accuracy compared to the baseline rule-based approach. The model surfaced a customer segment that was high-spend but high-churn, invisible in aggregate reporting and actionable once isolated.',
      },
    ],
    outcomes: [
      { stat: '95%', label: 'Reporting time reduction (4 hr to 5 min)' },
      { stat: '110K+', label: 'Transactions processed in a single pipeline run' },
      { stat: '96K+', label: 'Customer profiles segmented and scored' },
      { stat: 'AUC 0.82', label: 'Churn model, 15% improvement over baseline' },
      { stat: '<5 min', label: 'End-to-end RFM, cohort, and churn dashboard runtime' },
    ],
    retro: [
      'Test the dashboard with a non-technical user before calling it done. I validated the numbers but not the experience. The first external demo revealed that the segment naming ("Champions," "At Risk") was obvious to me and opaque to someone who had not read the RFM literature.',
      'The churn model needs external validation before the AUC gets presented as a business metric. 0.82 on my test split is a technical result; what matters is whether the model’s predictions actually drove a different retention action. That feedback loop requires a live integration, not a retrospective analysis.',
      'The PDF export belongs in v1, not the roadmap. Execs share deliverables by email; a Streamlit URL does not travel. I optimized for the tool I found more interesting to build, not the format the user would actually distribute.',
    ],
    cta: {
      type: 'github',
      label: 'Check out the GitHub repo',
      href: 'https://github.com/hamidrizvi4/Purchase-Analytics-AI',
      more: [{ label: 'Live demo on Streamlit', href: 'https://analyticsai.streamlit.app/' }],
    },
  },

  // ==========================================================
  // SQUIRREL AI
  // ==========================================================
  {
    slug: 'squirrel',
    buildLabel: 'What we built',
    subtitle:
      'A codebase intelligence tool that gives you plain-English answers about any GitHub repo, and why the naive approach of dumping the whole repo into the context window does not survive contact with a real codebase.',
    stack: ['React', 'FastAPI', 'OpenAI', 'Embeddings', 'Python'],
    myRole: [
      'Product manager on a two-person team, a friend and me. My friend was the developer and wrote the code. I did the product work around it: the research, the scope (public GitHub repos first, private repos as the v2 target), and checking the answers on real repositories, so they were useful and not just plausible.',
      'Two people is the smallest team that still forces real product arguments, and we had them. The biggest was extraction depth versus shipping speed: the naive full-repo approach was simpler and faster to ship, the structured extraction layer was more engineering with a payoff we could only argue for. We settled it the honest way, ran the naive version against a real 50K-line codebase, and watched it collapse. Disagreements ended with evidence, not with whoever talked longer.',
    ],
    architecture: {
      person: 'Developer',
      inset: 'Cache',
      caption: 'v0 concatenated the whole repo into the prompt. It collapsed on a real 50K-line codebase.',
      steps: [
        {
          tone: 'person',
          label: 'Developer · repo URL',
          title: 'Any public GitHub repo.',
          note: 'Private repos are the v2 target.',
        },
        {
          tone: 'rules',
          label: 'Structured extraction',
          decision: 1,
          text: 'Language-specific parsers, the same output regardless of syntax.',
          chips: ['Functions and classes', 'Signatures and docstrings', 'Imports', 'Dependency graph'],
          meta: '11 languages',
        },
        {
          tone: 'rules',
          label: 'Embedding index',
          decision: 3,
          text: 'Built on the extracted metadata, with source paths carried through.',
          inset: {
            label: 'In-memory, TTL',
            steps: ['Key: repo URL + commit SHA', 'A new commit invalidates it'],
            note: '20 to 40 seconds cold, under a second after.',
          },
        },
        {
          tone: 'model',
          label: 'LLM answer',
          decision: 2,
          text: 'Answers from retrieved chunks, never the raw repo.',
          meta: 'Citation format enforced in the prompt',
        },
        {
          tone: 'rules',
          label: 'Citation validator',
          decision: 2,
          text: 'Every cited path is checked against the repo before the answer returns.',
          note: 'A path that does not exist is flagged, not returned as a confident answer.',
        },
        {
          tone: 'person',
          label: 'Answer with citations',
          title: '0 hallucinated paths',
          note: 'File paths and functions in every answer, so the developer jumps straight to the code.',
        },
      ],
    },
    decisions: [
      {
        title: 'Extract structure; don’t rely on the context window',
        setup:
          'The naive implementation of a codebase Q&A tool is to clone the repo, concatenate every file, and send the whole thing to the LLM. This works on toy repositories. On a real codebase with 50K+ lines, it fails immediately: most models hit context limits, latency is multi-second, and the signal-to-noise ratio collapses because the model is swimming in irrelevant code.',
        tradeoff:
          'Structured extraction (parse functions, classes, imports, file relationships) is more engineering but produces a compact, queryable representation of the codebase. Raw concatenation is simpler to build but only works on repos small enough to fit in a context window, which excludes most interesting targets. The extraction approach trades build time for accuracy and scale.',
        call:
          'Build the extraction layer first. For each file in a repo, extract: function and class names, their docstrings and signatures, import relationships, and the file’s role in the dependency graph. That structured metadata is what the embedding index is built on. The LLM answers questions against retrieved chunks of that index, not against the raw codebase. This means the accuracy of answers depends on the quality of extraction, which is testable, unlike raw context window stuffing.',
        result:
          'Multi-language support across 11 languages (Python, JS, TS, Go, Java, Rust, and more) because the extraction layer uses language-specific parsers, not a generic LLM prompt. Each parser produces the same structured output regardless of syntax. Answers are grounded in real file paths, function names, and class hierarchies rather than LLM confabulation.',
      },
      {
        title: 'File citations in every answer',
        setup:
          'Early prototypes returned plain-text answers: "The authentication logic lives in the user service and validates JWT tokens against the Redis cache." Correct, but unusable: a developer reading that answer still has to grep for it. The tool was not saving the onboarding time I was trying to save.',
        tradeoff:
          'Adding file path citations to every answer requires the retrieval system to know not just what text is relevant but what file it came from. That means maintaining source metadata through the embedding pipeline, an extra engineering requirement that complicates the indexing step. The alternative is plain-text answers that are faster to build and still useful for high-level questions, but miss the navigational value entirely.',
        call:
          'Citations are non-negotiable. The whole product value is navigation: knowing where to go, not just what exists. Every answer now includes the source file paths and the specific functions or classes referenced, formatted so a developer can jump directly to the code. The prompt template was redesigned to enforce citation format, and the API validates that cited paths exist in the repo before returning the answer.',
        result:
          'Context-aware Q&A with cited file references in every response. Users can follow citations directly to source without a second search step. This also made hallucination visible: if the model cited a file path that does not exist, the validation layer flags it rather than returning a confident wrong answer.',
      },
      {
        title: 'Cache the analysis, not just the answers',
        setup:
          'The first analysis of a repository is expensive: GitHub API calls to fetch the file tree, extraction across every source file, embedding generation for the index. On a medium-sized repo, this takes 20 to 40 seconds. That latency is acceptable once; it is fatal if it happens on every question.',
        tradeoff:
          'Caching the entire analysis (extraction and embeddings) means first-load is slow but every subsequent query is sub-second. Not caching means consistent latency of around 30 seconds per question, which makes the tool feel broken even if the answers are good. In-memory cache is simplest but ephemeral (lost on server restart). Persistent cache (disk or DB) survives restarts but adds complexity and storage requirements.',
        call:
          'In-memory cache with a TTL, deliberately accepting that cache misses happen if the process restarts. For a first version, the right call is reducing perceived latency for the common case (repeat queries on a repo the user just analyzed) rather than solving the persistence problem that only matters after users return on day two. The cache key is the repo URL plus commit SHA, so if the repo updates, the cache invalidates correctly.',
        result:
          'Sub-second subsequent queries on any previously analyzed repository. The cold-load time is disclosed to users upfront ("analyzing this repository...") so the wait is expected rather than surprising. The architecture makes persistent caching a two-line change when usage patterns justify it.',
      },
    ],
    outcomes: [
      { stat: '11', label: 'Languages supported via dedicated extraction parsers' },
      { stat: '100%', label: 'Answers carry file references, enforced by the prompt format and the validator, not measured' },
      { stat: '<1s', label: 'Subsequent query latency on cached repositories' },
      { stat: '0', label: 'Invented file paths returned, by construction: the validator blocks any path missing from the repo' },
    ],
    retro: [
      'We built the extraction engine before I had validated that users found the Q&A answers useful. The right sequence is: get one user to ask ten real questions about a codebase they know, evaluate whether the answers save them time, then build the infrastructure that enables that experience at scale. I sequenced it backwards.',
      'Multi-language support sounds impressive; Python, JS, and TypeScript handle 90% of the real use cases and the other 8 languages are undertested. I should have scoped 3-language support with high confidence rather than 11-language support with mixed accuracy.',
      'Private repo support is the actual product. Public GitHub repos are convenient for demos; the onboarding pain I was solving lives in private, company-owned codebases. I scoped to public repos for the MVP, which is the right call, but the roadmap should have been named and sequenced from day one rather than treated as a future consideration.',
    ],
    cta: {
      type: 'github',
      label: 'Check out the GitHub repo',
      href: 'https://github.com/hamidrizvi4/Squirrel-AI',
    },
  },

  // ==========================================================
  // EQUIPLY ASSET INTELLIGENCE
  // ==========================================================
  {
    slug: 'equiply',
    subtitle:
      'A hiring-tournament brief asked for two enriched CSV columns. I shipped a client-side data pipeline and a full asset-intelligence dashboard, solo, and still exported the exact clean CSV the minimum tier asked for.',
    stack: ['React', 'Vite', 'Tailwind CSS', 'PapaParse', 'Custom SVG charts'],
    myRole: [
      'A solo Optimal Tier submission to Equiply’s hiring tournament. I treated the deliberately underspecified brief as a product exercise rather than a data-cleaning task: decide what the end user of this data actually needs, build the smallest version of that, and still hand back the exact artifact the minimum tier required.',
    ],
    architecture: {
      person: 'Operations team',
      inset: 'Minimum tier, protected',
      caption: 'Runs entirely client-side: the equipment data never leaves the browser, and there are no external APIs.',
      steps: [
        {
          tone: 'person',
          label: 'Raw CSV',
          title: '801 medical devices',
          note: 'Parsed in the browser with PapaParse.',
        },
        {
          tone: 'rules',
          label: 'Heuristic extraction engine',
          decision: 2,
          text: 'Manufacture dates decoded from the serial numbers themselves.',
          chips: ['Numeric year-month blocks', 'Prefix-block decoding', 'Medical dictionary, 50+ brands'],
        },
        [
          {
            tone: 'rules',
            label: 'Parsed',
            title: '52%',
            note: 'High confidence. Every derived field traces back to a documented rule.',
          },
          {
            tone: 'person',
            label: 'Unreadable',
            decision: 3,
            title: '48%',
            note: 'Placeholder date so nothing crashes, confidence dropped to 30%, flagged for human audit.',
          },
        ],
        {
          tone: 'person',
          label: 'Asset intelligence dashboard',
          decision: 1,
          chips: ['Total assets', 'Data health', 'Critical replacements'],
          meta: '478 units critical · 25+ device types',
          inset: {
            label: 'One-click export',
            note: 'Strips all application metadata and produces exactly the clean CSV the brief asked for.',
          },
        },
      ],
    },
    decisions: [
      {
        title: 'Ship a product, not a CSV',
        setup:
          'The minimum submission tier was a clean, enriched CSV. That is a safe afternoon of work. But an enriched CSV still makes a human scroll 800 rows to figure out which equipment needs replacing, which is the actual job the data exists to do.',
        tradeoff:
          'Building a full dashboard risks over-engineering a submission that graders may only skim, and every hour on UI is an hour not spent hardening the extraction logic the brief explicitly graded. Shipping only the CSV is safe but indistinguishable from every other submission.',
        call:
          'Build the dashboard, but protect the requirement: a one-click export strips all application metadata and produces exactly the minimum-tier CSV. Ambition never put the baseline at risk. The dashboard renders real-time KPIs, total assets, data health, and critical replacements, on top of the same pipeline output.',
        result:
          '801 medical devices enriched, browsable, and filterable across 25+ device types, submitted at the Optimal Tier with the clean CSV export intact.',
      },
      {
        title: 'Heuristics over guesses when no API exists',
        setup:
          'With no external database to look up manufacture dates, the only place the data could come from was the serial numbers themselves, where manufacturers embed dates in proprietary formats.',
        tradeoff:
          'Hand-building a pattern-decoding engine for dozens of serial formats is slow, and it will never reach 100% coverage. Assigning plausible-looking default dates to everything is fast and looks complete, but silently fabricates the exact field the challenge graded.',
        call:
          'A custom heuristic extraction engine: direct numeric decoding for serials with embedded year-month blocks, prefix-block decoding that strips factory codes to isolate the date, and a medical dictionary that maps generic model names to standard device categories across 50+ brands.',
        result:
          '52% of serials parsed with high confidence. The rest degraded gracefully instead of failing, and every derived field traces back to a documented rule rather than a guess.',
      },
      {
        title: 'Flag uncertainty, never hide it',
        setup:
          'Some serial numbers are simply unreadable. The pipeline still has to produce a row, because a crashed pipeline helps nobody, but a fabricated date presented as fact is worse than a blank.',
        tradeoff:
          'Dropping unreadable rows keeps the dataset pure but shrinks it. Filling them silently keeps the dataset complete but poisons trust in every other row, because a reader can no longer tell which dates are real.',
        call:
          'Graceful degradation with visible confidence scoring: unreadable serials get a placeholder date so nothing crashes, but the row’s confidence score drops to 30% and the dashboard visually flags it for human audit. A Data Health KPI puts the honest number front and center.',
        result:
          '48% of rows flagged for human review instead of passing as fact. The dashboard tells you what it knows and, just as loudly, what it does not.',
      },
    ],
    outcomes: [
      { stat: '801', label: 'Medical devices enriched across 25+ device types' },
      { stat: '478', label: 'Units flagged critical for replacement planning' },
      { stat: '52%', label: 'Serials parsed with high confidence, rest flagged for audit' },
      { stat: '100%', label: 'Client-side, equipment data never leaves the browser' },
    ],
    retro: [
      'Calibrate the confidence scores against a hand-labeled sample. 52% high confidence is the heuristic grading its own homework; verifying even 50 rows by hand would turn that into a measured precision number, and probably move it.',
      'The lifespan thresholds behind Good, Warning, and Critical came from my own research, not from a hospital biomedical team. Before anyone plans a replacement budget on this dashboard, those thresholds need validation from the people who actually maintain the machines.',
      'No real operations user ever navigated the dashboard. The KPI hierarchy reflects my read of the brief, and the first session with an actual equipment manager would almost certainly reorder it.',
    ],
    cta: {
      type: 'github',
      label: 'Check out the GitHub repo',
      href: 'https://github.com/hamidrizvi4/equiply-intelligence',
    },
  },
];

export function getDeepDive(slug: string): DeepDive | undefined {
  return deepDives.find((d) => d.slug === slug);
}
