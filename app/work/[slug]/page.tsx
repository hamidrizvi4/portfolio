/**
 * /work/[slug]: one case study.
 *
 * Skim layer first: what it is, its status, the demo and code links, the film
 * or hero, problem and build, outcome numbers, stack, and up to three
 * screenshots. Then my role, how it works, the evaluation, each decision as
 * problem → call → result, what broke, and where it stands.
 *
 * Content, keyed by slug: lib/projects.ts (meta, images), caseStudies in
 * lib/personal-data.ts (the summary), lib/deep-dives.ts (the long form).
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { projects } from '@/lib/projects';
import { caseStudies } from '@/lib/personal-data';
import { getDeepDive, type Decision } from '@/lib/deep-dives';
import PageIntro from '@/components/site/PageIntro';
import ProjectVisual from '@/components/home/ProjectVisual';
import SectionHeader from '@/components/home/SectionHeader';
import LexTrackDiagram from '@/components/work/LexTrackDiagram';
import ArchDiagram from '@/components/work/ArchDiagram';
import ChapterBody from '@/components/work/ChapterBody';
import Figure from '@/components/work/Figure';
import ProjectFilm from '@/components/work/ProjectFilm';
import ResultsTable from '@/components/work/ResultsTable';

type Params = { params: { slug: string } };

// Only the known slugs exist; anything else is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

function load(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  const study = caseStudies.find((c) => c.id === slug);
  const dive = getDeepDive(slug);
  if (i === -1 || !study || !dive) return null;
  return { i, project: projects[i], study, dive, next: projects[(i + 1) % projects.length] };
}

export function generateMetadata({ params }: Params): Metadata {
  const data = load(params.slug);
  return data ? { title: data.project.title, description: data.dive.subtitle } : {};
}

const pad = (n: number) => String(n).padStart(2, '0');

const DECISION_PARTS: [Exclude<keyof Decision, 'title' | 'figure'>, string][] = [
  ['setup', 'The problem'],
  ['call', 'The call'],
  ['result', 'The result'],
];

// Long-form copy: one readable column, offset right on desktop.
const PROSE = 'md:col-span-8 md:col-start-5';

interface StorySection {
  id: string;
  label: string;
  body: JSX.Element;
}

export default function CaseStudyPage({ params }: Params) {
  const data = load(params.slug);
  if (!data) notFound();
  const { i, project, study, dive, next } = data;
  // LexTrack's diagram is bespoke; the rest render from data.
  const diagram =
    project.slug === 'lextrack' ? <LexTrackDiagram /> : dive.architecture && <ArchDiagram arch={dive.architecture} />;

  // Demo and code within reach of the first screen, not only at the end.
  const topLinks = dive.cta ? [dive.cta, ...(dive.cta.more ?? []).slice(0, 1)] : [];
  const shots = (project.details ?? []).filter((s) => s.upClose !== 'only');

  const story = [
    {
      id: 'role',
      label: 'My role',
      body: (
        <div className={`flex flex-col gap-5 ${PROSE}`}>
          {dive.myRole.map((p) => (
            <p key={p} className="max-w-[68ch] text-lg leading-relaxed text-beige/90">
              {p}
            </p>
          ))}
        </div>
      ),
    },
    diagram && {
      id: 'architecture',
      label: 'Architecture',
      body: <div className={`min-w-0 ${PROSE}`}>{diagram}</div>,
    },
    dive.evaluation && {
      id: 'evaluation',
      label: 'Evaluation',
      body: (
        <div className={`flex min-w-0 flex-col gap-14 ${PROSE}`}>
          <div className="flex flex-col gap-5">
            {dive.evaluation.intro.map((p) => (
              <p key={p} className="max-w-[68ch] text-lg leading-relaxed text-beige/90">
                {p}
              </p>
            ))}
          </div>
          {dive.evaluation.tables.map((t) => (
            <ResultsTable key={t.title} table={t} />
          ))}
        </div>
      ),
    },
    ...(dive.chapters ?? []).map((c) => ({ id: c.id, label: c.label, body: <ChapterBody chapter={c} /> })),
    {
      id: 'decisions',
      label: `Decisions (${pad(dive.decisions.length)})`,
      body: (
        <ol className="md:col-span-12">
          {dive.decisions.map((d, n) => (
            <li
              key={d.title}
              id={`decision-${n + 1}`}
              className="scroll-mt-28 grid gap-6 border-b border-rule py-10 first:pt-0 last:border-b-0 md:grid-cols-12 md:gap-0 md:py-14"
            >
              {/* No column gap: the answers line up with the PROSE column above. */}
              <div className="md:col-span-4 md:pr-10">
                <span className="label">{pad(n + 1)}</span>
                <h3 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.05] text-beige">{d.title}</h3>
              </div>
              <dl className="flex flex-col gap-6 md:col-span-8">
                {DECISION_PARTS.map(([key, name]) => (
                  <div key={key}>
                    <dt className="label">{name}</dt>
                    <dd className={`mt-2 max-w-[68ch] leading-relaxed ${key === 'call' ? 'text-beige' : 'text-beige/85'}`}>
                      {d[key]}
                    </dd>
                  </div>
                ))}
              </dl>
              {d.figure && <Figure fig={d.figure} className="min-w-0 md:col-span-8 md:col-start-5 md:mt-10" />}
            </li>
          ))}
        </ol>
      ),
    },
    dive.lessons?.length && {
      id: 'broke',
      label: 'What broke',
      body: (
        <ol className="grid gap-x-10 gap-y-12 md:col-span-12 md:grid-cols-2">
          {dive.lessons.map((l, n) => (
            <li key={l.title} className="border-t border-rule pt-6">
              <span className="label">{pad(n + 1)}</span>
              <h3 className="mt-3 font-display text-[clamp(1.5rem,2.4vw,2.1rem)] leading-tight text-beige">{l.title}</h3>
              <p className="mt-3 max-w-[60ch] leading-relaxed text-beige/85">{l.body}</p>
            </li>
          ))}
        </ol>
      ),
    },
    ...(dive.checklists ?? []).map((c, n) => ({
      id: `list-${n}`,
      label: c.title,
      body: (
        <ul className={`flex flex-col ${PROSE}`}>
          {c.items.map((item) => (
            <li key={item} className="border-b border-rule py-4 leading-relaxed text-beige/90 first:pt-0">
              {item}
            </li>
          ))}
        </ul>
      ),
    })),
    dive.retro.length > 0 && {
      id: 'retro',
      label: 'What I’d do differently',
      body: (
        <ol className={`flex flex-col ${PROSE}`}>
          {dive.retro.map((r, n) => (
            <li key={r} className="flex gap-6 border-b border-rule py-6 first:pt-0">
              <span className="label pt-1">{pad(n + 1)}</span>
              <p className="max-w-[64ch] leading-relaxed text-beige/90">{r}</p>
            </li>
          ))}
        </ol>
      ),
    },
    study.links?.length && {
      id: 'writing',
      label: 'Writing',
      body: (
        <ul className={`flex flex-col ${PROSE}`}>
          {study.links.map((l) => (
            <li key={l.url} className="border-b border-rule">
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-baseline justify-between gap-6 py-5"
              >
                <span className="font-display text-[clamp(1.5rem,2.2vw,1.9rem)] leading-tight text-beige transition-colors duration-base group-hover:text-burgundy-bright">
                  {l.label}
                </span>
                <span className="label shrink-0">
                  Read ↗<span className="sr-only"> (opens in a new tab)</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ),
    },
  ].filter((s): s is StorySection => Boolean(s));

  return (
    <article>
      <PageIntro
        eyebrow={`[ Case study ${pad(i + 1)} / ${pad(projects.length)} ]`}
        aside={
          <Link href="/work" className="hover:text-beige">
            ← All work
          </Link>
        }
        title={project.title}
      >
        <p className="label mt-6">
          [{project.dates ?? project.year}] · {project.role} · {project.category}
        </p>
        <p className="mt-8 max-w-4xl font-display text-[clamp(1.35rem,2.4vw,2.2rem)] leading-[1.2] text-beige">
          {dive.subtitle}
        </p>
        {project.note && (
          <p className="mt-6 max-w-3xl border-l-2 border-burgundy-bright pl-4 text-camel">{project.note}</p>
        )}
        {topLinks.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-3">
            {topLinks.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-camel-dim px-5 text-beige transition-colors duration-fast hover:border-burgundy-bright hover:text-burgundy-bright"
                >
                  {l.label} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </PageIntro>

      {project.film ? (
        <ProjectFilm title={project.title} film={project.film} />
      ) : (
        project.hero && (
          <ProjectVisual
            title={project.title}
            shot={project.hero}
            sizes="100vw"
            priority
            className="mt-12 aspect-video w-full md:mt-16"
          />
        )
      )}

      <section aria-labelledby="summary-label" className="container-site mt-section">
        <SectionHeader id="summary-label" label="[ Summary ]" />
        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <h3 className="label">Problem</h3>
            <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-beige/90">{study.problem}</p>
          </div>
          <div>
            <h3 className="label">{dive.buildLabel ?? 'What I built'}</h3>
            <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-beige/90">{study.build}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="outcomes-label" className="container-site mt-section">
        <SectionHeader id="outcomes-label" label="[ Outcomes ]" />
        <dl className="grid grid-cols-2 lg:grid-cols-3">
          {dive.outcomes.map((o) => (
            <div key={o.label} className="flex flex-col gap-2 border-b border-rule py-8 pr-4">
              <dt className="order-2 max-w-xs text-beige/90">{o.label}</dt>
              <dd className="order-1 font-display text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.02] text-beige lining-nums">
                {o.stat}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-10 flex flex-wrap items-baseline gap-x-6 gap-y-3">
          <h3 className="label">Stack</h3>
          <ul className="flex flex-wrap gap-2">
            {dive.stack.map((s) => (
              <li key={s} className="rounded-full border border-rule px-4 py-1.5 text-sm text-beige">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {shots.length > 0 && (
        <div className={`container-site mt-section grid gap-4 md:gap-6 ${shots.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
          {shots.map((shot) => (
            <ProjectVisual
              key={shot.src}
              title={project.title}
              shot={shot}
              sizes={`(min-width: 768px) ${shots.length === 2 ? '46vw' : '30vw'}, 92vw`}
              className="aspect-[16/10] w-full [&_img]:object-left-top [&_img]:transition-transform [&_img]:duration-slow [&_img]:ease-out hover:[&_img]:scale-110"
            />
          ))}
        </div>
      )}

      {story.map((s, n) => (
        <section key={s.id} aria-labelledby={`${s.id}-label`} className="container-site mt-section">
          <SectionHeader id={`${s.id}-label`} label={`[${pad(n + 1)}] ${s.label}`} />
          <div className="mt-10 grid grid-cols-[minmax(0,1fr)] md:mt-14 md:grid-cols-12">{s.body}</div>
        </section>
      ))}

      <section aria-labelledby="cta-label" className="container-site mt-section">
        <SectionHeader id="cta-label" label={dive.cta?.type === 'github' ? '[ The code ]' : '[ See it ]'} />
        {dive.cta ? (
          <a
            href={dive.cta.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-8 inline-flex items-baseline gap-4 font-display text-[clamp(2rem,5vw,4.5rem)] leading-tight text-beige"
          >
            <span className="underline decoration-camel-dim decoration-1 underline-offset-[0.18em] transition-colors duration-base group-hover:text-burgundy-bright group-hover:decoration-burgundy-bright">
              {dive.cta.label}
            </span>
            <span aria-hidden="true">↗</span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : null}
        {!!dive.cta?.more?.length && (
          <ul className="mt-8 flex flex-col gap-x-8 gap-y-3 sm:flex-row sm:flex-wrap">
            {dive.cta.more.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label text-camel underline-offset-4 transition-colors duration-fast hover:text-beige hover:underline"
                >
                  {l.label} ↗<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        {dive.cta ? null : (
          <p className="label mt-8">Demo coming soon</p>
        )}
      </section>

      <nav aria-label="Next project" className="container-site mt-section">
        <Link href={`/work/${next.slug}`} data-cursor="View" className="group block border-t border-rule pt-8">
          <span className="label">Next project →</span>
          <span className="mt-4 block font-display text-[clamp(3rem,9vw,8rem)] leading-[0.95] text-beige transition-colors duration-base group-hover:text-burgundy-bright group-focus-visible:text-burgundy-bright">
            {next.title}
          </span>
          <span className="label mt-6 block">{next.category}</span>
        </Link>
      </nav>
    </article>
  );
}
