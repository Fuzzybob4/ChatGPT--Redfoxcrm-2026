import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { jsonLd } from '@/lib/site';

export interface CompareRow {
  job: string;
  them: string;
  redfox: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

/** Shared layout for the honest "RedFox vs X" pages. */
export function ComparePage({
  eyebrow,
  title,
  intro,
  themLabel,
  rows,
  stayWith,
  faq,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  themLabel: string;
  rows: CompareRow[];
  /** When the alternative is honestly the better choice. */
  stayWith: string[];
  faq: FaqItem[];
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
        })}
      />
      <header className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground text-balance">{title}</h1>
        <p className="text-lg text-muted-foreground max-w-3xl">{intro}</p>
      </header>

      <section className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="bg-accent">
            <tr>
              <th className="text-left py-3 px-4 font-semibold text-foreground">The job</th>
              <th className="text-left py-3 px-4 font-semibold text-foreground">{themLabel}</th>
              <th className="text-left py-3 px-4 font-semibold text-foreground">RedFox CRM</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.job} className="border-t border-border align-top">
                <td className="py-3 px-4 font-medium text-foreground">{r.job}</td>
                <td className="py-3 px-4 text-muted-foreground">{r.them}</td>
                <td className="py-3 px-4 text-foreground">{r.redfox}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rounded-lg border border-border p-6">
        <h2 className="text-xl font-bold text-foreground mb-3">When you should stay with {themLabel.toLowerCase()}</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
          {stayWith.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Questions lighting installers ask</h2>
        {faq.map((f) => (
          <div key={f.q} className="rounded-lg border border-border p-5">
            <h3 className="font-semibold text-foreground">{f.q}</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
          </div>
        ))}
      </section>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/signup"><Button size="lg" className="w-full sm:w-auto">Start Your 30-Day Free Trial</Button></Link>
        <Link href="/landing/pricing"><Button size="lg" variant="outline" className="w-full sm:w-auto">See pricing</Button></Link>
      </div>
    </div>
  );
}

export const SEASONAL_FAQ: FaqItem = {
  q: 'Will I pay for twelve months to use it for three?',
  a: 'Only if you want to. RedFox is month to month: pay during the season and cancel anytime, or pay for the year up front and save 20%. Off-season you can still schedule January takedowns, re-book last year’s customers and run landscape lighting jobs.',
};
