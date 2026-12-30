/**
 * ChapterBody.tsx
 *
 * One titled section of a case study write-up: opening paragraphs, a table of
 * words, pictures, then short points. Content is data: `chapters` in
 * lib/deep-dives.ts. The table becomes one labelled card per row on phones.
 */

import type { Chapter } from '@/lib/deep-dives';
import Figure from './Figure';

export default function ChapterBody({ chapter }: { chapter: Chapter }) {
  const { intro, table, figures, points } = chapter;
  return (
    <div className="flex min-w-0 flex-col gap-10 md:col-span-8 md:col-start-5 md:gap-14">
      {!!intro?.length && (
        <div className="flex flex-col gap-5">
          {intro.map((p) => (
            <p key={p} className="max-w-[68ch] text-lg leading-relaxed text-beige/90">
              {p}
            </p>
          ))}
        </div>
      )}

      {table && (
        <>
          <ul className="flex flex-col md:hidden">
            {table.rows.map((row) => (
              <li key={row[0]} className="border-b border-rule py-5 first:border-t">
                <dl className="flex flex-col gap-3">
                  {row.map((cell, i) => (
                    <div key={cell}>
                      <dt className="label">{table.columns[i]}</dt>
                      <dd className={`mt-1 leading-relaxed ${i === 0 ? 'text-camel' : 'text-beige/90'}`}>{cell}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
          <table className="hidden w-full table-fixed border-collapse text-left md:table">
            <thead>
              <tr className="border-b border-rule">
                {table.columns.map((c) => (
                  <th key={c} scope="col" className="label pb-3 pr-6 font-normal">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={row[0]} className="border-b border-rule align-top">
                  {row.map((cell, i) => (
                    <td key={cell} className={`py-5 pr-6 leading-relaxed ${i === 0 ? 'text-camel' : 'text-beige/90'}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {figures?.map((f) => <Figure key={f.src} fig={f} className="min-w-0" />)}

      {!!points?.length && (
        <ul className="flex flex-col">
          {points.map((p) => (
            <li key={p.term} className="grid gap-1 border-b border-rule py-5 first:border-t lg:grid-cols-[14rem_1fr] lg:gap-8">
              <strong className="font-normal text-beige">{p.term}</strong>
              <span className="leading-relaxed text-beige/85">{p.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
