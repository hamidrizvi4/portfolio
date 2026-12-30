/**
 * IntroIcon.tsx
 *
 * The small framed pictures set into the laptop's intro (HeroSection). Each is
 * an Apple-style tile: a superellipse, not a rounded rectangle (`.squircle` in
 * globals.css), with a coloured rim. They sit beside the word they picture, so
 * they are hidden from screen readers.
 *
 * Art: the avatar is Hamid's own; the hand and the Statue of Liberty are
 * Microsoft Fluent Emoji (MIT), the hand recoloured to match the avatar; the
 * torch is NYU's mark from nyu.edu; the red mark is LexTrack AI's.
 */

import Orb from '@/components/site/Orb';

export type IconName = 'hamid' | 'orb' | 'newYork' | 'nyu' | 'lextrack';

const NYU_TORCH =
  'M72 52H20V0H72V52ZM44.2017 45.9189C44.2594 46.2872 45.0539 46.4606 45.2272 45.9189L47.0472 31.5106H42.6344L44.2089 45.9189H44.2017ZM48.5856 30.4706V28.2894H41.0817V30.4706H48.5856ZM46.4189 27.2206C55.9306 27.5672 56.6094 18.8933 56.6456 15.6506C56.6456 15.4628 56.5517 15.4483 56.5083 15.5783C56.2267 16.2572 54.9917 18.6767 51.5611 20.1428C48.4989 21.4572 46.6572 24.44 46.3322 27.1194C46.3178 27.1844 46.3756 27.2206 46.4189 27.2206ZM45.3717 26.5922C46.8739 19.37 52.7528 19.1967 53.28 17.8244C54.1033 15.6867 52.6011 11.895 52.2183 11.4472C52.1822 11.3967 52.1244 11.4328 52.11 11.4689C51.3156 13.2167 50.0228 14.885 49.0767 15.6506C47.7406 16.7267 42.6417 20.5111 45.2489 26.5922C45.2778 26.6644 45.3572 26.65 45.3717 26.5922ZM44.3317 26.8811C41.1467 20.0778 47.5167 15.6794 48.5567 14.7261C48.7011 14.5961 48.665 14.4661 48.6722 14.3144C48.6722 12.1694 47.4444 8.70278 47.04 8.20444C46.9822 8.125 46.9317 8.16111 46.91 8.24056C46.3683 10.3567 43.465 13.5056 42.88 14.1917C37.9617 20.0417 39.0883 23.6022 44.2233 26.9606C44.2883 27.0039 44.3678 26.9606 44.3317 26.8811ZM42.9089 27.1194C37.5789 23.9417 38.1133 19.3989 40.3233 16.0622C40.3739 15.99 40.3883 15.8744 40.3739 15.7372C40.28 14.9428 39.4133 12.935 39.0522 12.3861C38.9583 12.2489 38.8789 12.2561 38.8717 12.3572C38.8428 13.2672 37.81 15.5422 36.2283 18.1639C34.5456 20.9517 34.5456 27.0039 42.8944 27.2422C42.9739 27.2422 42.9956 27.1628 42.9161 27.1194H42.9089Z';

const RIM: Record<IconName, string> = {
  hamid: '#e3ab4c',
  orb: '#7d2433',
  newYork: '#7fa8dc',
  nyu: '#8a4fc0',
  lextrack: '#f6b3ab',
};

/* eslint-disable @next/next/no-img-element -- tiny fixed-size art, already at display size */
function Art({ name }: { name: IconName }) {
  switch (name) {
    case 'hamid':
      return (
        <span className="absolute inset-0 bg-[linear-gradient(#f3ede4,#d9cfc1)]">
          <img src="/hero/icons/hamid.webp" alt="" className="absolute -left-[16%] top-[5%] h-[106%] w-[106%] max-w-none mix-blend-multiply" />
          <img src="/hero/icons/hand.webp" alt="" className="intro-wave absolute bottom-[7%] right-[4%] h-[45%] w-auto max-w-none" />
        </span>
      );
    case 'orb':
      return (
        <span className="absolute inset-0 grid place-items-center bg-[linear-gradient(#fff,#f3e6e4)]">
          <Orb state="idle" className="w-[74%]" />
        </span>
      );
    case 'newYork':
      return (
        <span className="absolute inset-0 bg-[linear-gradient(#a9cdf5,#e6f1fc)]">
          <img src="/hero/icons/liberty.webp" alt="" className="absolute -bottom-[2%] left-0 h-full w-full" />
        </span>
      );
    case 'nyu':
      return (
        <svg viewBox="20 0 52 52" className="absolute inset-0 h-full w-full bg-white">
          <path d={NYU_TORCH} fill="#57068c" />
        </svg>
      );
    case 'lextrack':
      return (
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full bg-white">
          <circle cx="50" cy="50" r="39" fill="#ea3b2e" />
          <g transform="translate(11 11) scale(.78)" fill="#f4f4f4" stroke="#f4f4f4" strokeLinecap="round">
            <path d="M62 43 Q50 62 29 76" fill="none" strokeWidth="11.5" />
            <circle cx="63" cy="37.5" r="13.6" stroke="none" />
          </g>
        </svg>
      );
  }
}

export default function IntroIcon({ name }: { name: IconName }) {
  return (
    <span aria-hidden="true" className="intro-icon squircle" style={{ background: RIM[name] }}>
      <span className="squircle absolute inset-[0.05em] overflow-hidden">
        <Art name={name} />
      </span>
    </span>
  );
}
