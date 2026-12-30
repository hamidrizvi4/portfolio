import type { Metadata } from 'next';
import { byTier, projects } from '@/lib/projects';
import PageIntro from '@/components/site/PageIntro';
import SelectedWork from '@/components/home/SelectedWork';
import EarlierWork from '@/components/home/EarlierWork';

export const metadata: Metadata = {
  alternates: { canonical: '/work' },
  openGraph: { title: 'Work · Hamid Rizvi', url: '/work', images: ['/opengraph-image.png'] },
  title: 'Work',
  description:
    'Case studies: LexTrack AI in production, then the Claude Support Triage Agent, ResidenceOS, and QuadTax. Each covers the constraint, the calls I made, the numbers, and what broke.',
};

const MAIN = projects.filter((p) => p.tier !== 'earlier');
const pad = (n: number) => String(n).padStart(2, '0');

export default function WorkPage() {
  return (
    <>
      <PageIntro eyebrow="[ Work ]" aside={`[ ${pad(projects.length)} case studies ]`} title="Work">
        <p className="mt-8 max-w-3xl font-display text-[clamp(1.35rem,2.4vw,2.2rem)] leading-[1.2] text-beige">
          LexTrack AI is the production work. The support triage agent, ResidenceOS, and QuadTax are the three I’d
          walk you through first, starting with the triage agent: public code and a real evaluation. Each case study
          covers the constraint, the calls I made, the numbers, and what broke.
        </p>
      </PageIntro>
      <SelectedWork
        id="index"
        items={MAIN}
        label={`[01] Experience and selected work (${pad(MAIN.length)})`}
        aside="[2025 — 2026]"
      />
      <EarlierWork label={`[02] Earlier work (${pad(byTier('earlier').length)})`} />
    </>
  );
}
