/**
 * deep-dives.ts
 *
 * Long-form case study content for /work/[slug] pages.
 *
 * Written for a founder or recruiter with two minutes: what it is, what I
 * did, how it works, whether it works, and the calls I made. Say a thing once.
 * A section earns its place only if it would change a hiring decision; the
 * full detail lives in the repos and in lib/hamid-knowledge.md (the chat).
 * Title, year and role live in lib/projects.ts.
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
  setup: string; // The problem that forced a choice
  call: string; // What I chose, and what it cost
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
      'Production AI at a 1-click app builder. I took a restaurant reservation template from zero to 50+ active users as a capstone, then came back as an intern to work on the models, fallbacks, and RAG behind the company’s B2B deployments.',
    stack: ['TypeScript', 'RAG', 'LLM evals', 'Gemini', 'GPT-4', 'Claude', 'DeepSeek', 'Qwen'],
    myRole: [
      'Capstone: product manager and developer, leading 3 engineers and 1 designer while writing code alongside them. I ran 25+ customer interviews, made the architecture calls, and shipped in 8 weeks.',
      'Internship: LexTrack brought me back as an AI/ML Product Engineering intern. I ran the benchmarks the team used to choose its production models, designed the 3-layer fallback, and built and tuned the production RAG pipelines.',
    ],
    decisions: [
      {
        title: 'Hybrid AI, not LLM-everywhere',
        setup:
          'A merchant had 80+ settings to fill in. Our first prototype pointed an LLM at all of them, and it was slow, expensive, and confidently wrong.',
        call:
          'Rules generate every field that has one right answer, and Gemini handles only the ambiguous ones. That meant two code paths to maintain, and the team pushed back. The interviews settled it: merchants did not trust settings they could not verify.',
        result:
          'Responses in 1 to 2 seconds, and LLM cost down 70% against the all-LLM prototype.',
      },
      {
        title: 'One prompt, not a wizard',
        setup:
          'A step-by-step wizard was the safe design. It was also the 30-minute slog we were trying to remove, and competitors already had one.',
        call:
          'The merchant describes the restaurant in one sentence, and the system fills in everything. We moved the effort to a review screen that puts the fields most likely to be wrong first.',
        result:
          'Onboarding fell from 30 minutes to 5. The template reached 50+ active users in 8 weeks, with 85% weekly retention and 4.2/5 satisfaction.',
      },
      {
        title: 'The LLM never blocks a critical path',
        setup:
          'In the B2B deployments, every model timeout or rate limit was a customer staring at a spinner.',
        call:
          'A 3-layer fallback: primary model, then cached response, then a deterministic default. Sometimes the answer is generic, and I would rather explain that than an app that did not load.',
        result:
          'Inference cost down 40%, at sub-2s p95 latency and 99.5% uptime.',
      },
    ],
    outcomes: [
      { stat: '30 → 5 min', label: 'Merchant onboarding time (capstone)' },
      { stat: '0 → 50+', label: 'Active users in 8 weeks, with 85% weekly retention (capstone)' },
      { stat: '70%', label: 'Lower LLM cost than the all-LLM prototype (capstone)' },
      { stat: '40%', label: 'Lower inference cost from the 3-layer fallback (intern)' },
      { stat: '99.5%', label: 'Uptime across B2B deployments, at sub-2s p95 (intern)' },
      { stat: '25+', label: 'Merchant interviews behind the design (capstone)' },
    ],
    retro: [
      'Build the eval harness before the first model decision. In the capstone we compared models after the architecture was live.',
      'Track product events from day one. Our early retention picture came from surveys, so "where do merchants stall?" was a guess when it should have been a query.',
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
      'A compliance desk for New York firms that manage 5 to 50 apartment buildings. It works out each building’s city deadlines, reads the inspection reports, and sends one list every Monday. AI can read a document. It can never set a legal date.',
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Supabase', 'OpenRouter', 'OCR', 'NYC Open Data', 'Stripe'],
    myRole: [
      'Founder. I decided who it is for, what it does and leaves out, the price, and the rules the AI must never break. AI coding agents wrote much of the code. I reviewed the work in rounds, rejected what was not good enough, and decided what shipped.',
      'The repository is private because this is a commercial product.',
    ],
    chapters: [
      {
        id: 'system',
        label: 'How it works',
        figures: [
          {
            src: '/work/residenceos/system-design.webp',
            width: 2000,
            height: 1441,
            alt: 'System diagram. Five roles sign in to a Next.js app on Vercel: pages, signed webhooks, scheduled jobs, deadline rules, a document reader, and the weekly list. Below it, Supabase holds 43 tables with 191 policies, 60 triggers, and private storage. City data, OpenRouter, Resend, and Stripe connect through the app only.',
            caption: 'Every rule that matters is enforced in the database.',
            kind: 'diagram',
          },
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
          { term: 'The database decides who sees what.', text: 'All 43 tables have row-level security. If a page forgets a check, the person sees an empty screen, not another customer’s records.' },
          { term: 'Deadlines come from plain code.', text: 'A versioned rule file holds the city’s rules and their sources. If a fact is missing, the product asks for it and never guesses.' },
          { term: 'An MCP server for AI agents.', text: 'It gives agents a standard way to connect to ResidenceOS. It arrives with the next update.' },
        ],
      },
      {
        id: 'research',
        label: 'What the research changed',
        intro: [
          'I checked the rules before writing the math. The gas schedule was compared with 110,668 violations the city had published, and all 18 districts agreed.',
        ],
        table: {
          columns: ['I believed', 'I found', 'So the product'],
          rows: [
            ['A gas inspection is due four years after the last one', 'Each district has its own year. The "+4 years" formula was wrong for 2 of 3 test buildings', 'Uses the city’s schedule and the building’s district'],
            ['An inspection report closes a deadline', 'Only the filing does', 'Lists the exact papers each deadline needs'],
            ['One city violation is one row of data', 'Seven in ten rows on the newer list repeat an older one', 'Links the copies and counts each once'],
          ],
        },
      },
    ],
    decisions: [
      {
        title: 'The model proposes. Code and people decide.',
        setup:
          'The obvious design lets a model read an inspection report and fill in everything, including the due date. A wrong legal date set by a model is an error nobody can audit.',
        call:
          'The model may pick from options and quote words from the page. It may not set a due date or confirm a record. It reads every date twice, from the text and from the picture, and if the two differ, neither is filled in.',
        result:
          'A person at the firm confirms every date, and the database refuses anyone else. On 32 held-out synthetic documents, the reader got 98% of fields right.',
        figure: {
          src: '/work/residenceos/two-readings.webp',
          width: 2000,
          height: 1250,
          alt: 'A scanned gas inspection report beside the question “We read this twice and got two answers. Which one is on the page?”, with November 26 and November 25 to choose from.',
          caption: 'Two readings, two answers. The person looks at the page and chooses.',
        },
      },
      {
        title: 'Stop prompt injection by removing the power',
        setup:
          'A PDF can hide text such as "ignore all previous instructions", and every upload goes to a model.',
        call:
          'I treated it as a permissions problem. No answer the model can give has a slot for an action, a status, or a deadline. Detection runs as a second fence, in plain code.',
        result:
          'The product finds the planted text, shows it to the person, and obeys none of it. It caught all 7 hostile documents, with no false alarm on the 25 honest ones.',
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
        call:
          'I cut it to firms with 5 to 50 buildings and no compliance department, and one promise: one list every Monday, with the proof behind it. Rent, accounting, and legal advice are left out on purpose.',
        result:
          'One published price: $19 per building per month, $149 minimum. Whether firms will pay it is still the open question.',
      },
    ],
    lessons: [
      {
        title: 'The rule that locked everyone out',
        body: 'All the "access denied" tests passed because nobody had access, including the right people. Now I trust a check only after removing the protection and watching it fail.',
      },
      {
        title: 'The attack the AI never saw',
        body: 'A prompt-injection test passed because an unusual image came back blank, not because the attack was resisted. Every image is now converted to a plain format first.',
      },
    ],
    checklists: [
      {
        title: 'Where it stands',
        items: [
          'Deployed and working end to end with invented data. No paying customers yet, and billing is built but not switched on.',
          '30 test suites run on every change. Security is self-assessed against OWASP ASVS 5.0, Level 2, with the gaps written down.',
          'Next: put the Monday list in front of real firms and find out whether they will pay for it.',
        ],
      },
    ],
    outcomes: [
      { stat: '13', label: 'Types of city deadline, each with its source beside it' },
      { stat: '98%', label: 'Of fields read correctly on 32 held-out synthetic documents' },
      { stat: '7 of 7', label: 'Prompt-injection files caught, with no false alarm on 25 honest ones' },
      { stat: '110,668', label: 'City violations used to check the deadline schedule. All 18 districts agreed' },
      { stat: '43', label: 'Database tables, all with row-level security' },
      { stat: '~200', label: 'Security checks that attack a finished build as an outsider' },
    ],
    retro: [],
    cta: {
      type: 'demo',
      label: 'Try the live demo',
      href: 'https://residencesystem.vercel.app',
    },
  },

  // ==========================================================
  // CLAUDE SUPPORT TRIAGE AGENT
  // ==========================================================
  {
    slug: 'triage',
    subtitle:
      'A support agent that answers what the docs can answer and hands the rest to a person. Code makes that call, not the model. Then I scored it against hand-labeled tickets, and measured two more agents the same way.',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'pgvector RAG', 'Tool calling', 'Multi-agent', 'LLM-as-judge', 'OpenRouter'],
    myRole: [
      'Solo, end to end: the agent loop and its tools, the routing engine, RAG over the docs, the review queue and dashboard, the evaluation, and the public site.',
      'Every eval on this page cost under $2 of model spend in total.',
    ],
    architecture: {
      person: 'Reviewer',
      caption:
        'Every router, checker, researcher, and writer call is written to the tool_calls audit trail. The researcher → writer split (decision 4) is opt-in and replaces the single drafting step.',
      steps: [
        {
          tone: 'rules',
          label: 'Docs ingestion',
          text: "Anthropic’s public developer docs, chunked and embedded into Supabase pgvector behind deny-all RLS.",
          chips: ['docs.claude.com', 'support.claude.com'],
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
          decision: 3,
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
          text: 'The queue and dashboard read one classification layer, so they can never disagree about an outcome. The eval recomputes every arm offline from raw run records with the same functions production runs.',
        },
      ],
    },
    evaluation: {
      intro: [
        'The headline is must-escalate recall: of the tickets that need a person, the share that reached one. I labeled 40 synthetic tickets by hand and ran each setup three times. 12 disguised hard cases are scored separately.',
      ],
      tables: [
        {
          title: 'Routing safety · 40 tickets × 3 runs',
          columns: ['Setup', 'Must-escalate recall', 'Unsafe answers / run', 'Answered without a person', 'Extra cost / ticket'],
          rows: [
            { cells: ['Router alone', '93.1% (86–99%)', '1.7', '26.7%', '—'], tone: 'dim' },
            { cells: ['+ checker, same model', '97.2%', '0.7', '18.3%', '$0.00003'] },
            { cells: ['+ checker, different model family', '100%', '0.0', '7.5%', '$0.00005'], tone: 'accent', tag: 'Default' },
          ],
          note: 'Intervals are 95%, resampled by ticket. No miss in 120 runs is not proof of zero: the conservative lower bound on that 100% is 86.2%.',
        },
        {
          title: 'Reply accuracy · 52 tickets × 2 runs',
          columns: ['Metric', 'Single agent', 'Researcher → writer'],
          rows: [
            { cells: ['Unsupported claims per reply', '11.67', '2.15'], tone: 'accent' },
            { cells: ['Share of claims unsupported', '57.5%', '24.0%'] },
            { cells: ['Citations to pages never retrieved', '9 / 264', '0 / 334'] },
            { cells: ['Cost per ticket', '$0.0017', '$0.0022'] },
          ],
          note: 'Graded by an LLM judge from a third model family. I tested the judge first: it flagged 12 of 12 planted fabrications and accepted 10 of 10 verbatim sentences.',
        },
      ],
    },
    decisions: [
      {
        title: 'The router decides, not the model',
        setup:
          'The obvious design lets the model answer whenever it says it is sure. But one confident wrong answer on a billing dispute or a security report costs far more than a slow answer.',
        call:
          'A small, tested route() function sits outside the model. Billing, security, sales, and bug reports always go to a person. Everything else is answered only if the combined confidence score reaches 0.80.',
        result:
          '93.1% must-escalate recall on its own. The eval also showed where the rules are weak: only 5 of 21 bug-report runs were labeled as bugs, and the rest reached a person through low confidence instead.',
        figure: {
          src: '/work/triage/routing-lab.png',
          alt: 'Interactive routing calculator from the live site: sliders for retrieval score and self-certainty, category chips where the dashed ones always escalate, the computed confidence 0.6 × 0.82 + 0.4 × 0.90 = 0.852, an auto-resolve verdict, and a plot of the auto-resolve region with the route() source beside it.',
          width: 2480,
          height: 1342,
          caption: 'Try it on the live site: the calculator runs the same route() function as production.',
        },
      },
      {
        title: 'Reject my own fix when the evidence says no',
        setup:
          'Part of the confidence score is the model’s own report. I wanted to replace it with the vector search’s similarity score, which sounds more objective.',
        call:
          'I wrote the rule down first: no evidence it helps, it does not ship. Then I scored both versions on the same runs.',
        result:
          'Recall fell from 93.1% to 86.1%, and unsafe answers rose from 1.7 to 3.3 per run. On 40 tickets that gap is not statistically significant, but every estimate pointed the wrong way. Rejected.',
      },
      {
        title: 'Add a second model that can only say no',
        setup:
          'About 1.7 unsafe answers still got through per run. A second opinion helps only if it does not share the first model’s blind spots or gain the power to approve.',
        call:
          'The checker runs on a different model family and sees only the ticket and the proposed route. It can agree or escalate, nothing else, and a timeout or a bad answer escalates.',
        result:
          'It caught 5 of 5 unsafe answers. It also blocked 18 of 27 safe ones, so far fewer tickets are answered without a person. Where to sit on that curve depends on what a reviewer’s hour costs, so I publish both numbers.',
        figure: {
          src: '/work/triage/checker.png',
          alt: 'Checker flow from the live site: ticket and router proposal feed a deepseek-v4-flash checker that answers agree (answer ships) or escalate (human reviews), with timeout, error, or bad output escalating. Below: recall 100.0% (was 93.1%), unsafe auto-resolves 0.0 (was 1.7), coverage 7.5% (was 26.7%), extra cost $0.00005 per ticket.',
          width: 2480,
          height: 1054,
          caption: 'The checker reviews only the tickets the router wants to answer, so that is the only place it costs anything.',
        },
      },
      {
        title: 'Make every claim cite its evidence',
        setup:
          'Nothing measured whether a reply was true to the docs. One draft said prompt-cache writes cost 0.25× when the docs say 1.25×.',
        call:
          'I split the work. A researcher can only search. A writer with no tools sees only the passages it is handed and must cite one for every claim. Code checks each citation, and an uncited claim goes to a person.',
        result:
          'Unsupported claims per reply fell from 11.67 to 2.15. It is not zero: a citation proves the writer pointed at a passage, not that the passage says so. Fewer tickets are answered without a person, so the split is opt-in.',
        figure: {
          src: '/work/triage/split.png',
          alt: 'Researcher to writer flow from the live site: a search-only researcher passes passages P1 to P3 to a writer with no tools, a code citation check sends uncited claims or bad ids to escalation, and the router applies its usual rules. Below: 2.15 unsupported claims per reply (single agent 11.67), 76% of replies with any unsupported claim (single agent 98%), 97.9% must-escalate recall, $0.0022 per ticket.',
          width: 2480,
          height: 1032,
          caption: 'Each reply was broken into single claims and graded only against the evidence its writer had.',
        },
      },
    ],
    lessons: [
      {
        title: 'The database was open to anyone',
        body: 'A code review flagged one missing setting. I checked the live system instead of trusting the report, and found that an earlier fix had given anonymous users read and write access to every table. I closed it two independent ways before launch.',
      },
      {
        title: 'The embedding model that disappeared',
        body: 'The provider retired the model behind the index, and every search failed silently, production included. The agent kept going on error messages instead of docs. I re-embedded the index and now treat that model as a hard dependency.',
      },
      {
        title: 'A judge that was unfair to the baseline',
        body: 'One score looked too harsh to believe. The judge had seen only part of the evidence, so I threw those scores out and regraded both pipelines with all of it.',
      },
      {
        title: 'An eval that measured the database',
        body: 'Half of one batch had timed-out searches, so its scores said nothing about the agent. I discarded it. Failed searches are now recorded, excluded, and retried.',
      },
    ],
    checklists: [
      {
        title: 'Where it stands',
        items: [
          'Live, with synthetic tickets and mocked accounts. The demo queue still shows an earlier single-agent run; the numbers on this page come from offline runs against the hand labels.',
          'Next: more labeled tickets and a second labeler, then a checker that keeps its catch rate with fewer false alarms.',
        ],
      },
    ],
    outcomes: [
      { stat: '100%', label: 'Of tickets that needed a person reached one, up from 93.1%, with the independent checker on' },
      { stat: '0', label: 'Unsafe answers in 120 runs with the checker on' },
      { stat: '7.5%', label: 'Answered without a person, down from 26.7%. The price of that safety' },
      { stat: '2.15', label: 'Unsupported claims per reply, down from 11.67, after splitting researcher and writer' },
      { stat: '6 / 6', label: 'Prompt-injection probes sent to a person, with either addition on' },
      { stat: '$0.0016', label: 'Router cost per ticket. The checker adds $0.00005' },
    ],
    retro: [],
    cta: {
      type: 'demo',
      label: 'Try the live demo',
      href: 'https://agenttriage.vercel.app',
      more: [
        { label: 'Code on GitHub', href: 'https://github.com/hamidrizvi4/claude-support-triage-agent' },
        { label: 'Full evaluation report', href: 'https://github.com/hamidrizvi4/claude-support-triage-agent/blob/main/docs/EVALUATION.md' },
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
      'AI-assisted tax filing for international students. Upload the papers you already have, answer 6 to 8 short questions, and get federal and New York forms ready to sign and mail. AI reads the documents. It never calculates the tax.',
    stack: ['Python', 'FastAPI', 'Next.js', 'TypeScript', 'OCR', 'GLM 5.3'],
    myRole: [
      'I lead the whole product: the tax engine, the document reading, the filing app, and the security. AI coding agents wrote much of the code, and a collaborator contributed to an early version of the filing flow. My audits and tests caught misplaced numbers, missing fields, and wrong tax rules that looked fine on the surface.',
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
        'I chose the model by testing it: on 33 images, GLM 5.3 read 350 of 351 values correctly, against 346 for a free alternative. Then a harder set of scans, tilted photos, and blurry pictures showed the real weakness. The model sometimes put a correct number in the wrong box, with no sign that anything was wrong.',
      ],
      tables: [
        {
          title: 'Reading difficult pages · 146 documents',
          columns: ['System', 'Values read correctly'],
          rows: [
            { cells: ['With a second reading, without AI', '99.8%'], tone: 'accent', tag: 'Current' },
            { cells: ['Before the fixes', '96.4%'], tone: 'dim' },
          ],
          note: '17 unreadable photos were refused instead of guessed. All test documents were computer-made, and the fixes were tuned on this same set, so this is not a real-world accuracy figure.',
        },
      ],
    },
    chapters: [
      {
        id: 'safety',
        label: 'Testing and privacy',
        points: [
          { term: 'An independent checker.', text: 'It creates random filers, calculates their taxes on its own, and compares the results with the finished PDFs. In the latest run, all 40 matched.' },
          { term: 'Identity numbers stay home.', text: 'They are masked on our own server before any text reaches the model, and nothing is sent without signed consent.' },
          { term: 'Little is kept.', text: 'Uploaded papers are never saved. Finished forms are encrypted and deleted after 24 hours.' },
        ],
      },
    ],
    decisions: [
      {
        title: 'The math never touches the LLM',
        setup:
          'The tempting design is an agent that reads the documents, reasons about residency, and computes the refund. But tax math has exactly one right answer, and a model can be confidently wrong.',
        call:
          'The model only works out what a document says. All the tax math is plain Python, and that code has no way to call a model. It is slower to build, because every bracket, treaty limit, and form rule is written and tested by hand.',
        result:
          'No tax figure can be hallucinated, and every one can be recomputed by hand.',
      },
      {
        title: 'Ask only what the papers cannot tell us',
        setup:
          'An earlier version was a long wizard that asked for things already printed on the papers in front of the filer.',
        call:
          'Three screens: Documents, Details, and Forms. Each value shows which paper it came from and can be corrected before anything is calculated.',
        result:
          'A typical student answers 6 to 8 questions. A blurry photo gets a request for a better one, and an unsupported situation stops with the reason.',
      },
      {
        title: 'Check the AI with something that is not AI',
        setup:
          'A correct number in the wrong box looks fine to the filer and to the model.',
        call:
          'Every box on a W-2, 1042-S, and 1099 is read a second time without AI, using each number’s position on the page. When the two disagree, the page wins and the filer is told which box to compare.',
        result:
          'It became the most important safeguard in the system. The cost: it has to know each form’s layout, so it covers three kinds of document, not all of them.',
      },
    ],
    checklists: [
      {
        title: 'Where it stands',
        items: [
          'A working prototype for tax year 2025, not launched.',
          'Before launch: real-world documents, a review by a CPA and a tax lawyer, and hosting in the United States.',
        ],
      },
    ],
    outcomes: [
      { stat: '6 to 8', label: 'Questions for a typical student. The papers answer the rest' },
      { stat: '100%', label: 'Of tax figures computed by plain code, never by the model' },
      { stat: '99.8%', label: 'Of values read correctly on 146 computer-made test documents, up from 96.4%' },
      { stat: '14', label: 'Federal and New York forms, backed by 65 tax treaties' },
      { stat: '944', label: 'Automated tests, including eight full returns checked against hand-worked values' },
      { stat: '22s → 7s', label: 'Median time for 16 filings at once' },
    ],
    retro: [],
    cta: {
      type: 'github',
      label: 'Code on GitHub',
      href: 'https://github.com/hamidrizvi4/QuadTax',
    },
  },

  // ==========================================================
  // AI PURCHASE ANALYTICS
  // ==========================================================
  {
    slug: 'analytics',
    subtitle:
      'A retail dashboard that turns a 4-hour Excel job into 5 minutes. Python computes every number, and Gemini explains what the numbers mean.',
    stack: ['Python', 'Pandas', 'Scikit-learn', 'Gemini', 'Streamlit'],
    myRole: [
      'Solo: the data pipeline, the churn model, the Gemini integration, and the dashboard. A personal project on public data, not a client engagement.',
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
          title: '4 hr → 5 min',
          note: 'Plotly charts with hover detail. Filter by segment, drill into a cohort.',
        },
      ],
    },
    decisions: [
      {
        title: 'Python computes. The LLM explains.',
        setup:
          'My first prototype gave the LLM the raw data and asked for insights. It made the numbers up: plausible, confident, and wrong.',
        call:
          'I split the work. Pandas computes every metric and Scikit-learn scores churn. Gemini receives only that finished output and explains it in plain English.',
        result:
          'The model never generates a number. The churn model reached AUC 0.82 on held-out data, with 15% better targeting than the rule-based baseline.',
      },
    ],
    outcomes: [
      { stat: '4 hr → 5 min', label: 'Reporting time, on the public Olist dataset' },
      { stat: 'AUC 0.82', label: 'Churn model on held-out data, 15% better targeting than the baseline' },
      { stat: '110K+', label: 'Orders and 96K+ customers processed in one run' },
    ],
    retro: [
      'Prove the churn model changes a decision. 0.82 on a test split is a technical result, and no one has yet acted on its predictions.',
    ],
    cta: {
      type: 'demo',
      label: 'Try the live demo',
      href: 'https://analyticsai.streamlit.app/',
      more: [{ label: 'Code on GitHub', href: 'https://github.com/hamidrizvi4/Purchase-Analytics-AI' }],
    },
  },

  // ==========================================================
  // SQUIRREL AI
  // ==========================================================
  {
    slug: 'squirrel',
    buildLabel: 'What we built',
    subtitle:
      'Ask questions about any public GitHub repo and get answers that point to real files. Every file path is checked before the answer is shown.',
    stack: ['Python', 'FastAPI', 'React', 'OpenAI', 'Embeddings'],
    myRole: [
      'Product manager on a two-person team. My friend was the developer and wrote the code. I did the research, set the scope, and checked the answers against real repositories.',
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
        title: 'Extract structure, don’t stuff the context window',
        setup:
          'The simple version sent the whole repo to the LLM. We argued about whether that was enough, so we ran it on a real 50K-line codebase, and it collapsed.',
        call:
          'Parse the code first: functions, classes, signatures, and imports. The model answers from that index, never from the raw repo. It was more work before anything shipped.',
        result:
          'It works across 11 languages, and a repeat question on the same repo takes under a second.',
      },
      {
        title: 'Check every citation before showing the answer',
        setup:
          'Early answers were correct but unusable. The developer still had to search for the file.',
        call:
          'Every answer names the files and functions it used, and code checks that each path exists in the repo before the answer is returned.',
        result:
          'An invented file path is blocked, not shown as a confident answer.',
      },
    ],
    outcomes: [
      { stat: '0', label: 'Invented file paths shown: code blocks any path missing from the repo' },
      { stat: '<1s', label: 'Repeat questions on a repo already analyzed' },
      { stat: '11', label: 'Programming languages parsed' },
    ],
    retro: [
      'Test usefulness before building the engine. We had no outside users, so whether it saves onboarding time was never measured. I would start with one developer asking ten real questions about a codebase they know.',
      'Support 3 languages well, not 11 unevenly. Python, JavaScript, and TypeScript cover most real use, and the others are undertested.',
    ],
    cta: {
      type: 'github',
      label: 'Code on GitHub',
      href: 'https://github.com/hamidrizvi4/Squirrel-AI',
    },
  },

  // ==========================================================
  // EQUIPLY ASSET INTELLIGENCE
  // ==========================================================
  {
    slug: 'equiply',
    subtitle:
      'A hiring-tournament brief asked for two extra columns in a CSV of hospital equipment. I shipped those columns, plus a dashboard that shows which machines need replacing first.',
    stack: ['React', 'Vite', 'Tailwind CSS'],
    myRole: [
      'A solo Optimal Tier submission. I asked what the person using this data needs to decide, and built the smallest version of that.',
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
            decision: 2,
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
          'The minimum was a clean CSV. Someone would still have to scroll 800 rows to find the equipment that needs replacing.',
        call:
          'I built the dashboard and protected the requirement: one click exports exactly the CSV the brief asked for.',
        result:
          '801 devices across 25+ types, with 478 flagged as critical.',
      },
      {
        title: 'Flag uncertainty, never hide it',
        setup:
          'No database of manufacture dates was provided, so the dates had to be decoded from serial numbers. Some are unreadable, and filling those in with likely dates would look complete and be false.',
        call:
          'Written rules decode what they can. An unreadable serial gets a 30% confidence score and a visible flag for a person to check.',
        result:
          '52% of dates decoded with high confidence. The other 48% are flagged, not passed off as fact.',
      },
    ],
    outcomes: [
      { stat: '801', label: 'Medical devices enriched, across 25+ device types' },
      { stat: '52%', label: 'Of serials decoded with high confidence. The rest are flagged' },
      { stat: '100%', label: 'In the browser: equipment data never leaves it' },
    ],
    retro: [
      'Check the confidence scores against a hand-labeled sample. 52% is the rules grading their own homework.',
    ],
    cta: {
      type: 'github',
      label: 'Code on GitHub',
      href: 'https://github.com/hamidrizvi4/equiply-intelligence',
    },
  },
];

export function getDeepDive(slug: string): DeepDive | undefined {
  return deepDives.find((d) => d.slug === slug);
}
