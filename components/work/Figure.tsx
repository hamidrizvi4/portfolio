/**
 * Figure.tsx
 *
 * A case study screenshot shown whole, at its natural ratio, with a caption.
 * Unlike ProjectVisual (a cropped slot), nothing here is cut off: these are
 * evidence for a decision, so every axis label has to stay in frame.
 */

import Image from 'next/image';
import type { Figure as FigureData } from '@/lib/deep-dives';

export default function Figure({ fig, className = '' }: { fig: FigureData; className?: string }) {
  return (
    <figure className={className}>
      <div
        className={`border border-rule bg-ink-2 ${fig.kind === 'diagram' ? 'overflow-x-auto' : 'overflow-hidden'} ${fig.kind === 'phone' ? 'max-w-[20rem]' : ''}`}
        {...(fig.kind === 'diagram' && { role: 'region', tabIndex: 0, 'aria-label': 'Diagram. Scroll sideways to see all of it.' })}
      >
        <Image
          src={fig.src}
          alt={fig.alt}
          width={fig.width}
          height={fig.height}
          sizes={fig.kind === 'phone' ? '20rem' : fig.kind === 'diagram' ? '(min-width: 768px) 66vw, 52rem' : '(min-width: 768px) 66vw, 100vw'}
          className={`h-auto w-full ${fig.kind === 'diagram' ? 'min-w-[52rem] md:min-w-0' : ''}`}
        />
      </div>
      {fig.caption && <figcaption className="mt-3 max-w-[68ch] text-sm leading-relaxed text-camel">{fig.caption}</figcaption>}
    </figure>
  );
}
