'use client';

/**
 * Preloader.tsx
 *
 * A thin ring fills in the middle of a blank page, then the page opens as a
 * circle from inside that ring. The ring follows heroProgress (the hero's
 * head-turn frames), with a floor so it never blinks past and a ceiling so a
 * slow connection never waits on decoration.
 * First visit per session only. PRELOADER_GATE runs inline in <head>
 * before first paint: on repeat visits or under reduced motion it marks
 * <html data-skip-preloader>, and globals.css hides the overlay, so it
 * never flashes.
 */

import { useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { heroProgress } from '@/lib/hero-state';

const SEEN_KEY = 'hr-preloaded';
const MIN_MS = 1100;
const MAX_MS = 4000;
const OPEN_MS = 950;
const RING = 22; // ring radius, px

export const PRELOADER_GATE = `try{if(sessionStorage.getItem('${SEEN_KEY}')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.setAttribute('data-skip-preloader','')}catch(e){document.documentElement.setAttribute('data-skip-preloader','')}`;

const easeInOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

export default function Preloader() {
  const [phase, setPhase] = useState<'loading' | 'opening' | 'done'>('loading');
  const rootRef = useRef<HTMLDivElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (document.documentElement.hasAttribute('data-skip-preloader')) {
      setPhase('done');
      return;
    }
    const start = performance.now();
    let opened = 0;
    let filled = 0;
    let raf = requestAnimationFrame(function frame(now) {
      const elapsed = now - start;
      if (!opened) {
        const loaded = elapsed > MAX_MS ? 1 : heroProgress.get();
        filled += (Math.min(elapsed / MIN_MS, loaded, 1) - filled) * 0.2;
        arcRef.current?.style.setProperty('stroke-dashoffset', String(1 - filled));
        if (filled > 0.995) {
          opened = now;
          setPhase('opening');
          try {
            sessionStorage.setItem(SEEN_KEY, '1');
          } catch {}
        }
      } else {
        const t = Math.min((now - opened) / OPEN_MS, 1);
        const reach = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 2;
        rootRef.current?.style.setProperty('--hole', `${RING + (reach - RING) * easeInOut(t)}px`);
        if (t === 1) {
          setPhase('done');
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  // Hold scroll until the page starts to open.
  useEffect(() => {
    if (!lenis) return;
    if (phase === 'loading') lenis.stop();
    else lenis.start();
  }, [lenis, phase]);

  if (phase === 'done') return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`preloader fixed inset-0 z-[100] grid place-items-center bg-[#e8dcc8] ${phase === 'opening' ? 'pointer-events-none' : ''}`}
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        strokeWidth="1.5"
        className={`h-12 w-12 -rotate-90 transition-opacity duration-base ${phase === 'opening' ? 'opacity-0' : ''}`}
      >
        <circle cx="24" cy="24" r={RING} className="stroke-ink/15" />
        <circle
          ref={arcRef}
          cx="24"
          cy="24"
          r={RING}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1}
          className="stroke-ink"
        />
      </svg>
    </div>
  );
}
