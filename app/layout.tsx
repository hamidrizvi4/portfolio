import type { Metadata, Viewport } from 'next';
import Providers from '@/components/site/Providers';
import Preloader, { PRELOADER_GATE } from '@/components/site/Preloader';
import Header from '@/components/site/Header';
import FooterCTA from '@/components/site/FooterCTA';
import Cursor from '@/components/site/Cursor';
import AskOrb from '@/components/site/AskOrb';
import { suggestedQuestions } from '@/lib/knowledge';
import { mono, sans } from './fonts';
import 'lenis/dist/lenis.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://hamidrizvi.vercel.app'),
  title: { default: 'Hamid Rizvi — AI and Product Engineer', template: '%s · Hamid Rizvi' },
  description:
    "AI and product engineer in New York. I build LLM products that treat model output as untrusted input, and prove them with evals. Production work at LexTrack AI. NYU ’26, open to AI Engineer, Forward Deployed Engineer, and Product Engineer roles.",
  authors: [{ name: 'Hamid Rizvi' }],
  keywords: [
    'AI Engineer',
    'Forward Deployed Engineer',
    'Product Engineer',
    'Agent Engineer',
    'LLM Evals',
    'NYU',
    'Hamid Rizvi',
    'LexTrack',
    'RAG',
    'LLM',
    'Gemini',
    'Portfolio',
  ],
  openGraph: {
    title: 'Hamid Rizvi — AI and Product Engineer',
    description: 'I build AI products where the model, the code, and a human each own the right part, then prove it with evals.',
    type: 'website',
    locale: 'en_US',
    siteName: 'Hamid Rizvi',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hamid Rizvi — AI and Product Engineer',
    description: 'I build AI products where the model, the code, and a human each own the right part, then prove it with evals.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a0a0b',
};

// Read on the server, so only the chips and their fallback answers reach the browser.
const prompts = suggestedQuestions();
// Pages are prerendered, so a knowledge-file edit that breaks the chips fails the build.
if (prompts.length === 0) {
  throw new Error('lib/hamid-knowledge.md: "## Suggested questions" parsed to zero prompts');
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: PRELOADER_GATE and the motion toggle set
    // data-* attributes on <html> before React hydrates.
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_GATE }} />
        <noscript>
          <style>{'.preloader{display:none}'}</style>
        </noscript>
      </head>
      <body className="bg-ink text-beige">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Providers>
          <Preloader />
          <Header />
          <main id="main">{children}</main>
          <FooterCTA />
          <AskOrb prompts={prompts} />
          <Cursor />
        </Providers>
      </body>
    </html>
  );
}
