'use client';

/**
 * ProjectFilm.tsx
 *
 * The 16:9 case study hero for a project with a film: the problem, how big it
 * is, and how the product is used. Looping, and always muted at first (browsers
 * block autoplay with sound); a narrated film gets an Unmute button. It plays while on screen
 * unless the visitor asked for less motion or pressed "Pause motion"; pressing
 * Play here overrides that for this film. The controls sit under the picture so
 * they never cover its captions, and the text version holds the same content.
 */

import { useEffect, useRef, useState } from 'react';
import { useMotionPrefs } from '@/components/site/Providers';
import type { Film } from '@/lib/projects';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function ProjectFilm({ title, film }: { title: string; film: Film }) {
  const video = useRef<HTMLVideoElement>(null);
  const { still } = useMotionPrefs();
  // null until the visitor presses Play or Pause; after that, their choice wins.
  const [wanted, setWanted] = useState<boolean | null>(null);
  const [onScreen, setOnScreen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    if (!video.current) return;
    const seen = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.3 });
    seen.observe(video.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    // A refused play() (low-power mode) leaves the poster and the Play button.
    if (onScreen && (wanted ?? !still)) v.play().catch(() => {});
    else v.pause();
  }, [onScreen, wanted, still]);

  const fullScreen = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!v) return;
    setWanted(true);
    // iPhones only have the prefixed call, on the video itself.
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
    else v.webkitEnterFullscreen?.();
  };

  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    // Set on the element inside the click, which is what lets it play aloud.
    v.muted = !muted;
    setMuted(!muted);
    if (muted) {
      v.currentTime = 0; // the narration makes sense from the start
      setWanted(true);
    }
  };

  const button = 'label shrink-0 py-3 text-beige transition-colors duration-base hover:text-burgundy-bright';

  return (
    <figure className="mt-12 md:mt-16">
      <video
        ref={video}
        className="aspect-video w-full bg-ink-2 object-cover"
        poster={film.poster}
        muted={muted}
        loop
        playsInline
        preload="none"
        aria-label={`${title}: a ${film.seconds}-second film ${film.sound ? 'narrated over quiet music, muted until you unmute it' : 'without sound'}. A text version follows.`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      >
        <source src={film.small} media="(max-width: 767px)" type="video/mp4" />
        <source src={film.src} type="video/mp4" />
      </video>

      <div className="container-site">
        <div className="flex flex-wrap items-center gap-x-5 border-b border-rule md:flex-nowrap md:gap-x-8">
          <button type="button" className={`${button} w-14 text-left`} onClick={() => setWanted(!playing)}>
            {playing ? 'Pause' : 'Play'}
            <span className="sr-only"> the {title} film</span>
          </button>
          {film.sound && (
            <button type="button" className={`${button} w-20 text-left`} onClick={toggleSound}>
              {muted ? 'Unmute' : 'Mute'}
              <span className="sr-only"> the {title} film</span>
            </button>
          )}
          {/* On the left: the docked orb sits bottom right. */}
          <button type="button" className={button} onClick={fullScreen}>
            Full screen
          </button>
          <input
            type="range"
            min={0}
            max={film.seconds}
            step={0.1}
            value={Math.min(time, film.seconds)}
            onChange={(e) => {
              const to = Number(e.target.value);
              setTime(to);
              if (video.current) video.current.currentTime = to;
            }}
            aria-label={`Position in the ${title} film`}
            aria-valuetext={`${clock(time)} of ${clock(film.seconds)}`}
            className="film-range order-first w-full min-w-0 md:order-none md:w-auto md:flex-1"
            style={{ '--at': `${(Math.min(time, film.seconds) / film.seconds) * 100}%` } as React.CSSProperties}
          />
          <span className="label shrink-0 tabular-nums" aria-hidden="true">
            {clock(time)} / {clock(film.seconds)}
          </span>
        </div>

        <figcaption className="grid gap-x-12 gap-y-2 pt-5 md:grid-cols-12">
          <p className="max-w-[60ch] text-sm leading-relaxed text-camel md:col-span-7">{film.caption}</p>
          <details className="text-sm leading-relaxed text-camel md:col-span-5">
            <summary className="label cursor-pointer text-beige hover:text-burgundy-bright">Read it instead</summary>
            <ol className="mt-4 flex list-decimal flex-col gap-2 pl-5 text-beige/85">
              {film.text.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
          </details>
        </figcaption>
      </div>
    </figure>
  );
}
