'use client';

/**
 * HeroHead.tsx
 *
 * The avatar in the hero. A still (public/hero/avatar.webp) paints first; a
 * canvas over the head then plays a 25-frame turn (public/hero/turn, 00 =
 * looking left, 12 = straight on, 24 = looking right) scrubbed by the mouse.
 * The frames are cropped to the head and meet the still exactly at the crop
 * edges, so only the head's pixels are ever redrawn.
 *
 * With no mouse movement for a few seconds (and on touch), the avatar glances
 * around on its own. Under reduced motion, "Pause motion", or Save-Data the
 * frames are never fetched and the still stands alone.
 */

import Image from 'next/image';
import { forwardRef, useEffect, useRef } from 'react';
import { useMotionPrefs } from '@/components/site/Providers';
import { heroProgress } from '@/lib/hero-state';

export const AVATAR = { width: 976, height: 1369 };

const FRAMES = 25;
const CENTER = 12;
const HEAD = { width: 600, height: 700 };
const IDLE_AFTER_MS = 3000;

const between = (min: number, max: number) => min + Math.random() * (max - min);

const HeroHead = forwardRef<HTMLDivElement, { className?: string }>(function HeroHead({ className = '' }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { still } = useMotionPrefs();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (still || saveData || !canvas || !ctx) return;

    let live = true;
    let loaded = 0;
    let raf = 0;
    let onScreen = true;
    let last = performance.now();
    let drawn = -1;
    let pos = CENTER;
    let pointer = 0; // -1 (left edge) … 1 (right edge)
    let lastMove = -Infinity;
    let glance = 0;
    let nextGlance = last + 2500;

    heroProgress.set(0);
    const frames = Array.from({ length: FRAMES }, (_, i) => {
      const img = new window.Image();
      img.src = `/hero/turn/${String(i).padStart(2, '0')}.webp`;
      const settle = () => {
        if (live) heroProgress.set(++loaded / FRAMES);
        if (live && loaded === FRAMES) raf = requestAnimationFrame(tick);
      };
      // A frame that fails to load still counts, so the preloader can't hang on it.
      img.decode().then(settle, settle);
      return img;
    });

    const draw = (p: number) => {
      const i = Math.floor(p);
      const mix = p - i;
      const a = frames[i];
      const b = frames[i + 1];
      if (!a.naturalWidth) return;
      ctx.globalAlpha = 1;
      ctx.drawImage(a, 0, 0);
      // Neighbouring frames are a few pixels apart, so blending them reads as in-between motion.
      if (mix > 0.01 && b?.naturalWidth) {
        ctx.globalAlpha = mix;
        ctx.drawImage(b, 0, 0);
      }
      drawn = p;
    };

    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      let look = pointer;
      if (now - lastMove > IDLE_AFTER_MS) {
        if (now > nextGlance) {
          glance = glance ? 0 : between(0.55, 1) * (Math.random() < 0.5 ? -1 : 1);
          nextGlance = now + (glance ? between(1200, 2200) : between(2200, 4500));
        }
        look = glance;
      }
      const target = Math.round(CENTER + CENTER * look);
      pos += (target - pos) * (1 - Math.exp(-dt * (now - lastMove > IDLE_AFTER_MS ? 4 : 8)));
      if (Math.abs(target - pos) < 0.02) pos = target;
      if (pos !== drawn) draw(pos);
      raf = onScreen ? requestAnimationFrame(tick) : 0;
    }

    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer = Math.sign(x) * Math.min(Math.abs(x) * 1.15, 1);
      lastMove = performance.now();
      glance = 0;
      nextGlance = lastMove + IDLE_AFTER_MS;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen && !raf && loaded === FRAMES) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(canvas);

    return () => {
      live = false;
      heroProgress.set(1);
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      ctx.clearRect(0, 0, HEAD.width, HEAD.height);
    };
  }, [still]);

  return (
    <div ref={ref} className={`aspect-[976/1369] ${className}`}>
      {/* unoptimized: the file is already sized and compressed to match the head frames. */}
      <Image
        src="/hero/avatar.webp"
        alt="Illustrated avatar of Hamid, wearing headphones and holding an open laptop"
        {...AVATAR}
        priority
        unoptimized
        draggable={false}
        className="h-full w-full max-w-none select-none"
      />
      <canvas
        ref={canvasRef}
        {...HEAD}
        aria-hidden="true"
        className="absolute left-[18.4426%] top-[1.4609%] h-[51.1322%] w-[61.4754%]"
      />
      {/* Continues the sweater below the crop, for phones whose toolbar collapses mid-scroll. */}
      <div aria-hidden="true" className="absolute left-[22.2%] top-[99.8%] h-[20%] w-[55.3%] bg-[#0d0d0d]" />
    </div>
  );
});

export default HeroHead;
