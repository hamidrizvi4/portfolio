'use client';

/**
 * HeroSection.tsx
 *
 * The opening: a white stage with the avatar (HeroHead) and one line of copy.
 * The section is taller than the screen and its stage is pinned, so scrolling
 * drives two beats:
 *   1. ZOOM  the camera pushes into the laptop until its screen is the page
 *   2. FILL  the intro on that screen inks in word by word
 * Then the stage unpins and the screen scrolls away over the dark page below.
 *
 * The laptop screen is real HTML, not part of the image. It is laid out at
 * full page size and scaled down onto the laptop, so the text is sharp when
 * the zoom ends. Avatar and screen scale around one shared fixed point.
 *
 * Every per-scroll change is written straight to the DOM. Reduced motion gets
 * the same content as two ordinary blocks (the motion-reduce: classes).
 */

import { useEffect, useRef } from 'react';
import { useMotionPrefs } from '@/components/site/Providers';
import { heroLight } from '@/lib/hero-state';
import { profile } from '@/lib/personal-data';
import HeroHead from './HeroHead';
import IntroIcon, { type IconName } from './IntroIcon';

/** The laptop's screen inside avatar.webp, as fractions of the image. */
const SCREEN = { x: 0.2249, y: 0.599, w: 0.5461, h: 0.2495 };

/** Scroll length of each beat, in screen heights. */
const ZOOM = 0.9;
const FILL = 0.9;
/** Pinned a moment longer once the text is complete, so the last line can be read. */
const REST = 0.15;
const TRACK = ZOOM + FILL + REST;

/**
 * The intro on the laptop. `accent` sets a phrase in italics; `icon` puts a
 * framed picture in front of its first word. Every claim traces to lib/hamid-knowledge.md.
 */
const INTRO: { text: string; accent?: true; icon?: IconName }[] = [
  { text: 'hi, i’m' },
  { text: 'Hamid, an', icon: 'hamid' },
  { text: 'AI and product engineer', accent: true, icon: 'orb' },
  { text: 'in' },
  { text: 'New\u00a0York.', icon: 'newYork' },
  { text: 'i studied computer science, then management of technology at' },
  { text: 'NYU.', icon: 'nyu' },
  { text: 'at' },
  { text: 'LexTrack AI', accent: true, icon: 'lextrack' },
  { text: 'i built the evals that picked our production models, and a fallback that cut inference cost' },
  { text: '40%.', accent: true },
  { text: 'on my own i’ve built a support agent scored against labeled tickets, and an NYC compliance desk where' },
  { text: 'code, not the model,', accent: true },
  { text: 'sets the legal deadlines. i’m looking for a team to build with next.' },
];
const WORDS = INTRO.flatMap(({ text, accent, icon }) =>
  text.split(' ').map((word, i) => ({ word, accent, icon: i === 0 ? icon : undefined })),
);
/** "hi, i’m Hamid," is inked from the start, so the laptop reads as a greeting. */
const LIT = 3;
const FAINT = 0.16;
/** How many words are mid-fade at once. */
const SOFT = 5;

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const smooth = (n: number) => n * n * (3 - 2 * n);

export default function HeroSection() {
  const { reduced } = useMotionPrefs();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const avatar = avatarRef.current;
    const copy = copyRef.current;
    const screen = screenRef.current;
    const intro = introRef.current;
    if (!section || !stage || !avatar || !copy || !screen || !intro) return;

    if (reduced) {
      const report = () => heroLight.set(section.getBoundingClientRect().bottom > 36);
      report();
      window.addEventListener('scroll', report, { passive: true });
      return () => {
        window.removeEventListener('scroll', report);
        heroLight.set(false);
      };
    }

    const words = Array.from(intro.children) as HTMLElement[];
    const shown: number[] = [];
    let raf = 0;
    let unit = 1;
    // Resting scale of the screen, the zoom that takes it to 1, and the fixed point both layers scale around.
    let rest = 1;
    let full = 1;
    let origin = { x: 0, y: 0 };
    let at = { x: 0, y: 0 };

    const measure = () => {
      const vw = stage.clientWidth;
      const vh = stage.clientHeight;
      unit = (section.offsetHeight - vh) / TRACK;
      const a = { x: avatar.offsetLeft, y: avatar.offsetTop, w: avatar.offsetWidth, h: avatar.offsetHeight };
      const w = SCREEN.w * a.w;
      const h = SCREEN.h * a.h;
      at = { x: a.x + SCREEN.x * a.w, y: a.y + SCREEN.y * a.h };
      // Page-sized, in the laptop screen's own proportions, covering the viewport.
      const W = Math.max(vw, vh * (w / h));
      const H = W * (h / w);
      screen.style.width = `${W}px`;
      screen.style.height = `${H}px`;
      rest = w / W;
      full = 1 / rest;
      origin = {
        x: ((vw - W) / 2 - at.x * full) / (1 - full),
        y: ((vh - H) / 2 - at.y * full) / (1 - full),
      };
      avatar.style.transformOrigin = `${origin.x - a.x}px ${origin.y - a.y}px`;
    };

    const draw = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const u = -rect.top / unit;
      const zoom = smooth(clamp(u / ZOOM));
      const fill = clamp((u - ZOOM) / FILL);

      // Exponential, so each bit of scroll magnifies by the same ratio and the push feels steady.
      const k = Math.pow(full, zoom);
      avatar.style.transform = `scale(${k})`;
      avatar.style.visibility = zoom === 1 ? 'hidden' : 'visible';
      screen.style.transform = `translate(${origin.x + (at.x - origin.x) * k}px, ${origin.y + (at.y - origin.y) * k}px) scale(${rest * k})`;
      screen.style.visibility = 'visible';

      const leave = clamp(u / 0.3);
      copy.style.opacity = String(1 - leave);
      copy.style.transform = `translateY(${leave * -24}px)`;
      copy.style.visibility = leave === 1 ? 'hidden' : 'visible';

      const front = fill * (words.length - LIT + SOFT);
      words.forEach((el, i) => {
        const v = i < LIT ? 1 : FAINT + (1 - FAINT) * clamp((front - (i - LIT)) / SOFT);
        if (shown[i] !== v) el.style.opacity = String((shown[i] = v));
      });

      heroLight.set(rect.bottom > 36);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const layout = () => {
      measure();
      draw();
    };

    layout();
    window.addEventListener('scroll', schedule, { passive: true });
    const ro = new ResizeObserver(layout);
    ro.observe(stage);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      ro.disconnect();
      heroLight.set(false);
      for (const el of [avatar, copy, screen, ...words]) el.removeAttribute('style');
    };
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Introduction"
      className="relative overflow-clip rounded-b-[clamp(1.5rem,3vw,3rem)] bg-white text-[#0a0a0b] motion-reduce:!h-auto"
      style={{ height: `calc(100lvh + ${TRACK * 100}svh)` }}
    >
      <div
        ref={stageRef}
        className="sticky top-0 h-[100lvh] overflow-hidden bg-white motion-reduce:relative motion-reduce:h-auto"
      >
        <div className="absolute inset-0 motion-reduce:relative motion-reduce:h-[100svh] motion-reduce:overflow-hidden">
          {/* Sits on the bottom of the small viewport. Wide screens give it the full height with copy
              beside it; narrow ones shrink it and put the copy above. */}
          <HeroHead
            ref={avatarRef}
            className="absolute left-1/2 top-[100svh] -ml-[calc(var(--avatar-h)*0.35646)] -mt-[var(--avatar-h)] h-[var(--avatar-h)] [--avatar-h:min(72svh,157vw,100svh-12.5rem)] wide:[--avatar-h:min(93svh,66vw)]"
          />

          <div
            ref={copyRef}
            className="absolute inset-x-0 top-[calc(var(--header-h)+0.5rem)] px-gutter wide:top-[42svh] wide:max-w-[calc(24vw+var(--gutter))] wide:pr-0"
          >
            <h1 className="text-[0.8125rem] text-[#0a0a0b]/60">
              <span className="sr-only">Hamid Rizvi, </span>AI Engineer · Product Engineer
            </h1>
            <p className="mt-2 max-w-[26rem] text-pretty text-[clamp(1.25rem,1.75vw,2.1rem)] font-medium leading-[1.18] tracking-[-0.015em]">
              i build AI products where the model, the code, and a human each own the right part, then prove it with evals.
            </p>
            <p className="mt-4 hidden gap-5 text-[0.9375rem] text-[#0a0a0b]/60 wide:flex">
              <a href="#work" className="underline-offset-4 hover:text-[#0a0a0b] hover:underline">
                skip to the work ↓
              </a>
              <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-[#0a0a0b] hover:underline">
                résumé ↗<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
        </div>

        {/* Hidden until it has been placed on the laptop, so it can't flash at full size. */}
        <div
          ref={screenRef}
          className="hero-screen invisible absolute left-0 top-0 flex origin-top-left items-center justify-center will-change-transform motion-reduce:visible motion-reduce:relative motion-reduce:py-24"
        >
          {/* A div, not a p: the orb icon is made of divs, which a paragraph can't hold. */}
          <div
            ref={introRef}
            className="w-[min(100vw-2*var(--gutter),25em)] text-[clamp(1.3rem,min(3.1vw,5.4svh),3.4rem)] leading-[1.34] tracking-[-0.02em] [@media(min-width:768px)_and_(min-height:700px)]:text-[clamp(1.9rem,min(3.1vw,5.4svh),3.4rem)]"
          >
            {WORDS.map(({ word, accent, icon }, i) => (
              <span key={i} className={accent && 'font-display italic tracking-normal'}>
                {icon ? (
                  <span className="whitespace-nowrap">
                    <IntroIcon name={icon} />
                    {word}
                  </span>
                ) : (
                  word
                )}{' '}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
