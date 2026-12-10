import type { Metadata } from 'next';
import { ComparePage, SEASONAL_FAQ } from '@/components/landing/compare-page';

export const metadata: Metadata = {
  title: 'Best CRM for a Christmas Light Business: RedFox vs General Field Service Software',
  description:
    'General field service tools are built for year-round trades. How RedFox CRM handles the lighting season: per-foot quotes, deposits, crew routes, takedowns and re-booking.',
  alternates: { canonical: '/landing/compare/field-service-software' },
};

export default function Page() {
  return (
    <ComparePage
      eyebrow="RedFox vs general field service tools"
      title="RedFox CRM vs general field service software for lighting companies"
      intro="Tools like Jobber or Housecall Pro are built for plumbers, HVAC and lawn crews who work all year. A lighting company has one short season, a January takedown and customers who re-book every year. Here is where that difference shows up."
      themLabel="General field service tools"
      rows={[
        { job: 'Who it’s built for', them: 'Many trades at once; lighting is one template among dozens.', redfox: 'Only holiday and landscape lighting installers.' },
        { job: 'Quoting', them: 'Usually priced per job or per hour.', redfox: 'Price rooflines by the linear foot and add wreaths, trees and garland as line items.' },
        { job: 'The season', them: 'Built for steady year-round work.', redfox: 'Built for the 8-week crunch: crew days in route order and a load list on every job.' },
        { job: 'Takedown & re-book', them: 'Set up by hand as separate jobs and follow-ups.', redfox: 'Takedowns from the same customer list, and a re-book link for last year’s customers.' },
        { job: 'Crew app', them: 'Often shows the full job, including prices.', redfox: 'Installers see the address, what to hang and what to load, never the price.' },
        { job: 'Pricing model', them: 'Often a base price plus a fee for each extra user.', redfox: 'Priced by team size with everything included: $49 for 3 users, $120 for 6, $199 for 12.' },
      ]}
      stayWith={[
        'Lighting is a small add-on to a year-round trade you already run in another tool.',
        'You need a large app marketplace or features RedFox doesn’t have yet.',
      ]}
      faq={[
        SEASONAL_FAQ,
        {
          q: 'What is the best CRM for a Christmas light business?',
          a: 'The one built around the season: per-foot quoting, deposits, routing crews through the 8 weeks, takedowns and re-booking. That is what RedFox is built for. Try it free for 30 days and run a few real jobs through it before you decide.',
        },
        {
          q: 'Can I bring my customers over from another tool?',
          a: 'Yes. Upload a CSV, or connect HubSpot or Square to import customers and invoices.',
        },
      ]}
    />
  );
}
