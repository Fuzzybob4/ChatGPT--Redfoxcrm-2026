import Link from 'next/link';
import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { CONTACT_EMAIL, FOUNDER } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About - RedFox CRM',
  description: `RedFox CRM is built by ${FOUNDER.name}, owner of ${FOUNDER.company}, for holiday and landscape lighting install companies.`,
  alternates: { canonical: '/landing/about' },
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">About RedFox CRM</p>
        <h1 className="text-4xl font-extrabold text-foreground text-balance">Built by a lighting installer, for lighting installers</h1>
      </header>

      <section className="flex flex-col sm:flex-row gap-6 items-start">
        {/* TODO(founder photo): replace the initials with a real photo. */}
        <div className="w-24 h-24 rounded-full bg-primary text-white flex items-center justify-center text-3xl font-bold shrink-0" aria-hidden>
          CS
        </div>
        <div className="space-y-4 text-muted-foreground leading-relaxed">
          {/* TODO(founder story): replace these two paragraphs with the why-I-built-this story in Christian's own words. */}
          <p>
            RedFox CRM is built by <span className="font-semibold text-foreground">{FOUNDER.name}</span>, owner of {FOUNDER.company},
            a holiday lighting install company in Central Texas. Lone Star was RedFox&apos;s first customer and still runs its
            season on it: estimates and deposits, the crew schedule, the crews&apos; time clock, invoices and re-booking.
          </p>
          <p>
            Every feature is built for the way a lighting company actually works: one busy season, quotes by the linear foot,
            installs and takedowns on a tight schedule, and customers who come back every year.
          </p>
          <p className="text-sm">
            {/* TODO(founder link): add Christian's LinkedIn URL here. */}
            Questions? Email <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">{CONTACT_EMAIL}</a>.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-border p-6 space-y-2 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">RedFox CRM</p>
        <p>265 Myrtle Street, Kyle, TX 78640</p>
      </section>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/signup"><Button size="lg" className="w-full sm:w-auto">Start Your 30-Day Free Trial</Button></Link>
        <Link href="/landing/pricing"><Button size="lg" variant="outline" className="w-full sm:w-auto">See pricing</Button></Link>
      </div>
    </div>
  );
}
