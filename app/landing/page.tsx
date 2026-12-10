import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import {
  Users,
  Calendar,
  DollarSign,
  BarChart3,
  CheckCircle2,
  Shield,
  Clock,
  Gift,
  UserCheck,
  ArrowRight,
  Lightbulb,
  Ruler,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { CONTACT_EMAIL, FOUNDER, SITE_NAME, SITE_URL, jsonLd } from '@/lib/site';

export const metadata: Metadata = {
  title: 'RedFox CRM - Holiday Lighting Installer Software',
  description:
    'Holiday lighting CRM for professional installers — quote by the foot, book deposits, route crews, bill, and re-book next season. 30 days free, then from $49/month.',
  alternates: { canonical: '/landing' },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/landing`,
    siteName: SITE_NAME,
    title: 'RedFox CRM - Run Your Lighting Season',
    description:
      'The CRM built for holiday and landscape lighting installers: quotes, deposits, crew routes, takedowns and re-booking in one place.',
    images: [{ url: '/hero-screenshot.png', width: 900, height: 620, alt: 'RedFox CRM map and route planning feature' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RedFox CRM - Run Your Lighting Season',
    description: 'The CRM built for holiday and landscape lighting installers.',
    images: ['/hero-screenshot.png'],
  },
};

const features = [
  {
    icon: UserCheck,
    title: 'Customer Management',
    description: 'Every customer, address, photo and note in one place, including what you installed last season.',
  },
  {
    icon: DollarSign,
    title: 'Estimates & Invoices',
    description: 'Send an estimate the customer approves online, take the deposit, and turn it into an invoice.',
  },
  {
    icon: Calendar,
    title: 'Scheduling & Routing',
    description: 'Drag & drop installs onto each crew’s day, in driving order, so trucks don’t zig-zag across town.',
  },
  {
    icon: Users,
    title: 'Crew Management',
    description: 'Crews clock in on their phones, see the day’s jobs and load list, and installers never see prices.',
  },
  {
    icon: Lightbulb,
    title: 'Customer Portal',
    description: 'Customers approve estimates, pay deposits and balances, and book next season from one link.',
  },
  {
    icon: BarChart3,
    title: 'Reports & Insights',
    description: 'See booked installs, deposits collected and balances still owed for the season.',
  },
];

/**
 * Real customer quotes only (first name + last initial, photo, role, outcome
 * in their words). The section stays hidden until at least one is added.
 */
const testimonials: { quote: string; name: string; role: string; photo: string }[] = [];

/** Real usage number from the RedFox database. Update with the date when it changes. */
const PROOF = {
  jobs: 92,
  completed: 86,
  updated: 'December 9, 2026',
};

const seasonBlocks = [
  {
    icon: Timer,
    title: 'The 8-week crunch',
    body:
      'October through mid-December is the whole year. RedFox puts every booked install on a crew’s day, in route order, with the load list on the crew’s phone, so when it rains you move the day instead of losing jobs.',
  },
  {
    icon: RotateCcw,
    title: 'January takedown and the re-book',
    body:
      'Takedowns are scheduled from the same customer list as installs, so none get forgotten. Then RedFox sends last year’s customers a link to re-book next season before they call someone else.',
  },
  {
    icon: Ruler,
    title: 'Quote by the linear foot, not by the house',
    body:
      'Measure the roofline, price it per foot, add wreaths, trees and garland as line items, and let the customer approve and pay the deposit online. The crew sees what to hang, never the price.',
  },
];

const pageJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    email: CONTACT_EMAIL,
    founder: { '@type': 'Person', name: FOUNDER.name },
    address: {
      '@type': 'PostalAddress',
      streetAddress: '265 Myrtle Street',
      addressLocality: 'Kyle',
      addressRegion: 'TX',
      postalCode: '78640',
      addressCountry: 'US',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, iOS, Android (browser)',
    description: 'CRM for holiday lighting and landscape lighting installation companies.',
    offers: { '@type': 'Offer', price: '49', priceCurrency: 'USD', url: `${SITE_URL}/landing/pricing` },
  },
];

export default function LandingPage() {
  return (
    <div className="overflow-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(pageJsonLd)} />

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="relative bg-[#0f0f0f] text-white overflow-hidden">
        {/* subtle background grid */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'linear-gradient(#e5222233 1px, transparent 1px), linear-gradient(90deg, #e5222233 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-0 sm:pt-16 lg:pt-20">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-end">

            {/* Left copy */}
            <div className="pb-12 lg:pb-20 space-y-7">
              <div className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-widest px-3 py-1.5 rounded-full">
                Built for Holiday &amp; Landscape Lighting Pros
              </div>

              <div className="space-y-3">
                <h1 className="text-4xl sm:text-6xl font-extrabold leading-[1.05] text-balance">
                  Run Your Lighting Season.
                </h1>
                <p className="text-4xl sm:text-6xl font-extrabold leading-[1.05] text-balance" >
                  Grow Your Route <span className="text-primary">Profits.</span>
                </p>
              </div>

              <p className="text-lg text-gray-300 max-w-md leading-relaxed">
                RedFox CRM is the all-in-one platform built specifically for holiday lighting and landscape lighting companies.
              </p>

              <ul className="space-y-3">
                {[
                  'Quote rooflines by the foot and take deposits online',
                  'Put every install on a crew’s day, in route order',
                  'Schedule takedowns and re-book last year’s customers',
                  'Crews clock in and see the load list, never the prices',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-gray-300">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link href="/signup">
                  <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white font-semibold px-8 h-12">
                    Start Your Free Trial
                  </Button>
                </Link>
                <Link href="/landing/support">
                  <Button size="lg" variant="ghost" className="w-full sm:w-auto border border-white/50 text-white bg-white/10 hover:bg-white/20 hover:text-white h-12 px-8 gap-2">
                    <Calendar className="w-4 h-4" />
                    Book a Demo
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-gray-400 pt-1">
                <span className="flex items-center gap-2"><Shield className="w-4 h-4" /> 30 days free, no credit card</span>
                <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> Then from $49/month · cancel anytime</span>
              </div>

              {/* Proof strip: real numbers only */}
              <p className="text-sm text-gray-300 border-l-2 border-primary pl-3">
                <span className="font-semibold text-white">{PROOF.jobs} lighting jobs scheduled and {PROOF.completed} completed in RedFox this season</span>{' '}
                by {FOUNDER.company}, the install company it was built for.{' '}
                <span className="text-gray-500">Updated {PROOF.updated}.</span>
              </p>
            </div>

            {/* Right — product screenshot */}
            <div className="relative flex items-end justify-center lg:justify-end pb-0">
              <div className="relative w-full max-w-2xl">
                {/* Glow effect behind image */}
                <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-3xl scale-95 translate-y-4" />
                <Image
                  src="/hero-screenshot.png"
                  alt="RedFox CRM map and route planning feature"
                  width={900}
                  height={620}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="relative z-10 w-full rounded-xl shadow-2xl border border-white/10"
                  priority
                />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────────── */}
      <section className="bg-white py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-12 items-start">

            {/* Left headline */}
            <div className="lg:col-span-2 space-y-6 lg:sticky lg:top-24">
              <h2 className="text-4xl font-extrabold text-gray-900 text-balance leading-tight">
                Everything You Need.<br />All in One Place.
              </h2>
              <div className="w-12 h-1 bg-primary rounded" />
              <p className="text-base text-gray-500 leading-relaxed">
                From the first roofline quote to the January takedown, RedFox keeps customers, crews, deposits and balances in one place instead of spreadsheets and text threads.
              </p>
              <Link href="/landing/features">
                <Button variant="default" className="gap-2 mt-2">
                  Explore Features <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            {/* Right feature grid */}
            <div className="lg:col-span-3 grid sm:grid-cols-2 gap-4">
              {features.map(({ icon: Icon, title, description }) => (
                <div key={title} className="group border border-gray-100 rounded-xl p-5 hover:border-primary/30 hover:shadow-md transition-all bg-white">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* ── THE SEASON ───────────────────────────────────────────── */}
      <section className="bg-[#0f0f0f] text-white py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-balance max-w-3xl">
            The 8 weeks that make your year. Booked, routed, billed.
          </h2>
          <p className="mt-4 text-gray-400 max-w-2xl">
            A generic field-service tool treats every job the same. A lighting company has one season, a takedown, and a re-book. RedFox is built around that.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {seasonBlocks.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-xl border border-white/10 bg-white/5 p-6">
                <Icon className="w-6 h-6 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-sm text-gray-300 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 rounded-xl border border-white/10 p-6">
            <h3 className="font-semibold">“Will I pay for twelve months to use it for three?”</h3>
            <p className="mt-2 text-sm text-gray-300 leading-relaxed">
              No. Pay monthly and cancel anytime, or pay for the year up front and save 20%. In the off-season you can still schedule takedowns, re-book customers and run landscape lighting jobs.
            </p>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS (real customers only; hidden until added) ── */}
      {testimonials.length > 0 && (
        <section className="bg-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-extrabold text-gray-900">What lighting companies say</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <figure key={t.name} className="rounded-xl border border-gray-200 p-6">
                  <blockquote className="text-gray-700">“{t.quote}”</blockquote>
                  <figcaption className="mt-4 flex items-center gap-3">
                    <Image src={t.photo} alt={t.name} width={40} height={40} className="rounded-full" />
                    <span className="text-sm"><span className="font-semibold text-gray-900">{t.name}</span><br /><span className="text-gray-500">{t.role}</span></span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FREE TRIAL CTA ───────────────────────────────────────── */}
      <section className="bg-white py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10 border border-gray-200 rounded-2xl p-8 sm:p-12">

            {/* Left */}
            <div className="flex items-center gap-6 shrink-0">
              <div className="w-20 h-20 rounded-full bg-red-50 border-4 border-red-100 flex items-center justify-center shrink-0">
                <Gift className="w-10 h-10 text-primary" />
              </div>
              <div>
                <h2 className="text-3xl font-extrabold text-gray-900">Start Your 30-Day<br />Free Trial Today</h2>
                <p className="text-sm text-gray-500 mt-2">No credit card required. Cancel anytime.</p>
              </div>
            </div>

            {/* Middle checklist */}
            <ul className="space-y-3 shrink-0">
              {[
                'Full access to all features',
                '30 days free, then $49/month for up to 3 users',
                'Less than one unbooked weekend, every month',
                'Free onboarding & support',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-gray-700">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                  {item}
                </li>
              ))}
            </ul>

            {/* Right CTAs */}
            <div className="flex flex-col items-center gap-3 shrink-0 w-full lg:w-auto">
              <Link href="/signup" className="w-full">
                <Button size="lg" className="w-full px-10 h-12 text-base font-semibold">
                  Start Free Trial
                </Button>
              </Link>
              <Link href="/landing/pricing" className="flex items-center gap-1.5 text-primary text-sm font-semibold hover:underline">
                See all plans <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

          </div>
          <p className="mt-6 text-center text-sm text-gray-500">
            Built for lighting installers running one to a dozen crews. Not a fit for large field-service enterprises or businesses outside lighting installation.
          </p>
        </div>
      </section>

      {/* ── FOUNDER ──────────────────────────────────────────────── */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row gap-6 items-start">
          {/* TODO(founder photo): replace the initials with a real photo of Christian. */}
          <div className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold shrink-0" aria-hidden>
            CS
          </div>
          <div>
            {/* TODO(founder): swap this for two or three sentences in Christian's own words. */}
            <p className="text-gray-700 leading-relaxed">
              RedFox was built by {FOUNDER.name}, owner of {FOUNDER.company}, a holiday lighting install company in Central Texas.
              Lone Star runs its estimates, crew schedule, time clock, invoices and re-booking on RedFox this season.
            </p>
            <p className="mt-3 text-sm font-semibold text-gray-900">
              {FOUNDER.name}, founder ·{' '}
              <Link href="/landing/about" className="text-primary hover:underline">Read the story</Link>
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}
