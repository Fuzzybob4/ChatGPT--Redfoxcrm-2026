import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SITE_URL, jsonLd } from '@/lib/site';

export const metadata = {
  alternates: { canonical: '/landing/pricing' },
  title: 'Pricing - RedFox CRM',
  description: 'RedFox CRM pricing: 30 days free, then $49/month for up to 3 users, $120 for 6, $199 for 12. Pay yearly and save 20%.',
};

const plans = [
  {
    name: 'Starter',
    price: '$49',
    period: '/month',
    description: 'For owner-operators getting organized',
    features: [
      'Up to 3 users (owner, office & crew logins)',
      '1 location',
      'Up to 3,000 customers & properties',
      'Scheduling & crew app',
      'Estimates, invoices & online pay',
      'Email support',
    ],
    cta: 'Start 30-Day Free Trial',
    highlighted: false,
  },
  {
    name: 'Professional',
    price: '$120',
    period: '/month',
    description: 'For a growing company with a crew or two',
    features: [
      'Up to 6 users: admin, office staff & installers',
      '1 location',
      'Up to 15,000 customers & properties',
      'Crew schedule board & auto-scheduling',
      'Crew app with GPS time clock & timesheets',
      'Customer portal, payment reminders & rebooking',
      'Priority email & chat support',
    ],
    cta: 'Start 30-Day Free Trial',
    highlighted: true,
  },
  {
    name: 'Business',
    price: '$199',
    period: '/month',
    description: 'For established companies running several crews',
    features: [
      'Up to 12 users',
      '1 location',
      'Unlimited customers & properties',
      'Everything in Professional',
      'Multi-year contracts & monthly billing plans',
      'Priority phone support',
    ],
    cta: 'Start 30-Day Free Trial',
    highlighted: false,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: '13+ users or multiple locations',
    features: [
      'Unlimited users',
      'Multiple locations',
      'Everything in Business',
      'Custom setup & data import',
      'Dedicated account manager',
    ],
    cta: 'Contact Us',
    highlighted: false,
  },
];


const addons = [
  {
    name: 'Recurring Services',
    price: '$29',
    description: 'Manage recurring service contracts and billing cycles',
    comingSoon: true,
  },
  {
    name: 'Route Optimization',
    price: '$49',
    description: 'Optimize routes for your crews to save time and fuel',
    comingSoon: true,
  },
  {
    name: 'Customer Portal Upsells',
    price: '$19',
    description: 'Allow customers to add optional services when paying invoices',
  },
  {
    name: 'SMS Notifications',
    price: '$29',
    description: 'Send text messages to customers about jobs and appointments',
    comingSoon: true,
  },
  {
    name: 'Email Campaigns',
    price: '$19',
    description: 'Send marketing emails and newsletters to customers',
  },
];

export default function PricingPage() {
  return (
    <div className="space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: 'RedFox CRM',
          description: 'CRM for holiday lighting and landscape lighting installation companies.',
          brand: { '@type': 'Brand', name: 'RedFox CRM' },
          offers: [
            { '@type': 'Offer', name: 'Starter (up to 3 users)', price: '49', priceCurrency: 'USD', url: `${SITE_URL}/landing/pricing` },
            { '@type': 'Offer', name: 'Professional (up to 6 users)', price: '120', priceCurrency: 'USD', url: `${SITE_URL}/landing/pricing` },
            { '@type': 'Offer', name: 'Business (up to 12 users)', price: '199', priceCurrency: 'USD', url: `${SITE_URL}/landing/pricing` },
          ],
        })}
      />
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            30 days free, no credit card. Then pay monthly and cancel anytime, or pay for a full year up front and save 20%.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            Starter is $49/month for up to 3 users: less than one unbooked weekend, every month.
          </p>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-lg border transition-all ${
                plan.highlighted
                  ? 'border-primary bg-primary/5 shadow-xl'
                  : 'border-border bg-background'
              } p-8`}
            >
              {plan.highlighted && (
                <div className="inline-block bg-primary text-background px-3 py-1 rounded-full text-xs font-semibold mb-4">
                  Best for 1–2 crews
                </div>
              )}
              <h3 className="text-2xl font-bold text-foreground mb-2">{plan.name}</h3>
              <p className="text-sm text-muted-foreground mb-6">{plan.description}</p>

              <div className="mb-8">
                <span className="text-5xl font-bold text-foreground">{plan.price}</span>
                <span className="text-muted-foreground ml-2">{plan.period}</span>
              </div>

              <Link href={plan.price === 'Custom' ? 'mailto:redfoxcrm1@gmail.com?subject=RedFox%20Enterprise' : '/signup'} className="w-full mb-8 block">
                <Button
                  variant={plan.highlighted ? 'default' : 'outline'}
                  size="lg"
                  className="w-full"
                >
                  {plan.cta}
                </Button>
              </Link>

              <div className="space-y-4">
                {plan.features.map((feature, fidx) => (
                  <div key={fidx} className="flex gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-muted-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Add-On Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-foreground mb-3">Power Up With Add-Ons</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Toggle these services on anytime from your dashboard. Add only what your business needs — cancel anytime.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {addons.map((addon) => (
            <div
              key={addon.name}
              className="rounded-lg border border-border bg-background p-6 flex flex-col gap-3 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-semibold text-foreground">{addon.name}</h3>
                <span className="text-primary font-bold whitespace-nowrap">{addon.price}<span className="text-xs text-muted-foreground font-normal">/mo</span></span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{addon.description}</p>
              {"comingSoon" in addon && addon.comingSoon && (
                <span className="w-fit rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                  Coming soon
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-accent rounded-lg p-8">
          <h2 className="text-3xl font-bold text-foreground mb-8">Feature Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Feature</th>
                  <th className="text-center py-3 px-4 font-semibold text-foreground">Starter</th>
                  <th className="text-center py-3 px-4 font-semibold text-foreground">Professional</th>
                  <th className="text-center py-3 px-4 font-semibold text-foreground">Business</th>
                  <th className="text-center py-3 px-4 font-semibold text-foreground">Enterprise</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Price', '$49/mo', '$120/mo', '$199/mo', 'Custom'],
                  ['Users (logins)', '3', '6', '12', 'Unlimited'],
                  ['Locations', '1', '1', '1', 'Multiple'],
                  ['Customers & Properties', '3,000', '15,000', 'Unlimited', 'Unlimited'],
                  ['Estimates, Invoicing & Online Pay', '✓', '✓', '✓', '✓'],
                  ['Crew App & GPS Time Clock', '✓', '✓', '✓', '✓'],
                  ['Customer Portal & Payment Reminders', '✓', '✓', '✓', '✓'],
                  ['Automatic Rebooking', '—', '✓', '✓', '✓'],
                  ['Multi-year Contracts', '—', '—', '✓', '✓'],
                  ['Support', 'Email', 'Email & chat', 'Phone', 'Dedicated manager'],
                ].map((row, ridx) => (
                  <tr key={ridx} className="border-b border-border hover:bg-background/50 transition-colors">
                    <td className="py-3 px-4 text-foreground font-medium">{row[0]}</td>
                    <td className="py-3 px-4 text-center text-muted-foreground">{row[1]}</td>
                    <td className="py-3 px-4 text-center text-muted-foreground">{row[2]}</td>
                    <td className="py-3 px-4 text-center text-muted-foreground">{row[3]}</td>
                    <td className="py-3 px-4 text-center text-muted-foreground">{row[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Price by team size vs a per-user competitor */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-border p-6 sm:p-8">
          <h2 className="text-3xl font-bold text-foreground mb-3">What a lighting crew actually pays</h2>
          <p className="text-muted-foreground mb-6 max-w-3xl">
            RedFox prices by team size: each plan includes a set number of logins for owners, office staff and installers, with
            everything included. Many field-service tools charge per extra user, which adds up fast once seasonal installers need logins.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Team size</th>
                  <th className="text-center py-3 px-4 font-semibold text-foreground">RedFox CRM</th>
                  <th className="text-center py-3 px-4 font-semibold text-foreground">QuoteIQ (cheapest way to get that many users)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['3 users', '$49/mo (Starter)', '$124.99/mo (Beginner, 2 users + 1 extra user at $25)'],
                  ['6 users', '$120/mo (Professional)', '$249.99/mo (Pro, 4 users + 2 extra users at $25)'],
                  ['12 users', '$199/mo (Business)', '$349.99/mo (Elite, 10 users + 2 extra users at $25)'],
                ].map((row) => (
                  <tr key={row[0]} className="border-b border-border">
                    <td className="py-3 px-4 font-medium text-foreground">{row[0]}</td>
                    <td className="py-3 px-4 text-center text-foreground">{row[1]}</td>
                    <td className="py-3 px-4 text-center text-muted-foreground">{row[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Monthly prices. QuoteIQ prices from its public pricing page (myquoteiq.com/pricing), checked December 2026; their entry plan is $29.99/month for 1 user.
            QuoteIQ is a broader home-service tool; RedFox is built only for lighting installers.
          </p>
        </div>
      </section>

      {/* Seasonal objection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-border p-6">
            <h3 className="font-semibold text-foreground">Will I pay for twelve months to use it for three?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Only if you want to. Pay monthly during the season and cancel anytime, or pay for the year up front and save 20%.
              Off-season, you can still schedule January takedowns, re-book last year&apos;s customers and run landscape lighting jobs.
            </p>
          </div>
          <div className="rounded-lg border border-border p-6">
            <h3 className="font-semibold text-foreground">Who is RedFox not for?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Large field-service enterprises and businesses outside lighting installation. It&apos;s built for holiday and landscape
              lighting companies running one to a dozen crews.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-accent rounded-lg p-12 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">Ready to Get Started?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Try every feature free for 30 days. No credit card required.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup" className="inline-block">
              <Button size="lg" variant="default">Start Your Free Trial</Button>
            </Link>
            <Link href="/landing/support" className="inline-block">
              <Button size="lg" variant="outline">Schedule a Demo</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
