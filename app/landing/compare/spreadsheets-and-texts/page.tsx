import type { Metadata } from 'next';
import { ComparePage, SEASONAL_FAQ } from '@/components/landing/compare-page';

export const metadata: Metadata = {
  title: 'RedFox CRM vs Spreadsheets and Text Threads for Christmas Light Businesses',
  description:
    'Running a Christmas light business on spreadsheets, a calendar and text threads? What changes when quotes, deposits, crew routes, takedowns and re-booking live in one CRM.',
  alternates: { canonical: '/landing/compare/spreadsheets-and-texts' },
};

export default function Page() {
  return (
    <ComparePage
      eyebrow="RedFox vs the status quo"
      title="RedFox CRM vs spreadsheets and text threads"
      intro="Most lighting companies start with a spreadsheet of addresses, a shared calendar and a lot of texts. It works until October, when requests, quotes, crews and payments all pile up in the same eight weeks."
      themLabel="Spreadsheets & texts"
      rows={[
        { job: 'Quoting', them: 'Measure the roofline, do the math in a sheet, text or email a price.', redfox: 'Price by the linear foot, add wreaths, trees and garland as line items, and send an estimate the customer approves online.' },
        { job: 'Deposits', them: 'Send a payment link separately and check the bank to see who paid.', redfox: 'The customer pays the deposit when they approve; the invoice shows deposit paid and balance due.' },
        { job: 'Scheduling crews', them: 'A calendar plus texts to each crew lead the night before.', redfox: 'Drag installs onto each crew’s day in route order; the crew sees the day on their phone.' },
        { job: 'What to load', them: 'Someone remembers which customer has a tote and which needs new lights.', redfox: 'Each job shows a load list and whether it’s last year’s tote, new lights or the customer’s own.' },
        { job: 'Crew hours', them: 'Paper timesheets or texted hours, added up by hand.', redfox: 'Crews clock in on their phones; weekly hours and estimated pay are added up for you.' },
        { job: 'Takedown', them: 'A second list in January, easy to lose track of.', redfox: 'Takedowns come from the same customer list as installs, so none are forgotten.' },
        { job: 'Next season', them: 'Scroll old texts and hope customers call back.', redfox: 'Send last year’s customers a link to re-book next season.' },
        { job: 'Cost', them: 'Free.', redfox: '30 days free, then from $49/month for up to 3 users.' },
      ]}
      stayWith={[
        'You do a handful of installs a season yourself and never hire a crew.',
        'You don’t take deposits or send invoices.',
      ]}
      faq={[
        SEASONAL_FAQ,
        {
          q: 'How hard is it to move my customer list over?',
          a: 'Upload your spreadsheet as a CSV, or connect HubSpot or Square to bring customers and invoices across. Onboarding help is free.',
        },
        {
          q: 'Do my installers see prices?',
          a: 'No. The crew app shows the address, what to hang and what to load, never what the customer paid.',
        },
      ]}
    />
  );
}
