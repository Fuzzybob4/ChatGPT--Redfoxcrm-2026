'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { NewsletterSubscribeModal } from './newsletter-subscribe-modal';

export function LandingFooter() {
  const [subscribeOpen, setSubscribeOpen] = useState(false);

  return (
    <>
      <footer className="bg-[#0f0f0f] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/landing" className="flex items-center gap-2">
              <Image
                src="/logo.png"
                alt="RedFox CRM"
                width={32}
                height={32}
                className="w-8 h-8"
              />
              <div className="flex flex-col leading-none">
                <span className="font-extrabold text-base text-white tracking-tight">REDFOX</span>
                <span className="text-[10px] font-semibold text-gray-500 tracking-widest uppercase">CRM</span>
              </div>
            </Link>
            <p className="text-sm text-gray-400 max-w-xs">
              The CRM built for holiday and landscape lighting install companies.
            </p>
            <p className="text-xs text-gray-500">
              Built by <Link href="/landing/about" className="text-gray-300 hover:text-white">Christian Shirrell</Link>, owner of Lone Star Lighting Displays.
            </p>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Product</h3>
            <ul className="space-y-3">
              <li><Link href="/landing/features" className="text-sm text-gray-400 hover:text-white transition-colors">Features</Link></li>
              <li><Link href="/landing/pricing" className="text-sm text-gray-400 hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/landing/compare/spreadsheets-and-texts" className="text-sm text-gray-400 hover:text-white transition-colors">RedFox vs spreadsheets</Link></li>
              <li><Link href="/landing/compare/field-service-software" className="text-sm text-gray-400 hover:text-white transition-colors">RedFox vs field service tools</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Company</h3>
            <ul className="space-y-3">
              <li><Link href="/landing/about" className="text-sm text-gray-400 hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/landing/support" className="text-sm text-gray-400 hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Resources</h3>
            <ul className="space-y-3">
              <li><Link href="/landing/support" className="text-sm text-gray-400 hover:text-white transition-colors">Help Center</Link></li>
              <li><Link href="/landing/api" className="text-sm text-gray-400 hover:text-white transition-colors">API Docs</Link></li>
              <li><Link href="/landing/faq" className="text-sm text-gray-400 hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Stay Updated</h3>
            <p className="text-sm text-gray-400 mb-3">Get tips, updates, and industry insights delivered to your inbox.</p>
            <Button
              variant="default"
              size="sm"
              onClick={() => setSubscribeOpen(true)}
            >
              Subscribe
            </Button>
          </div>
        </div>

        {/* Bottom section */}
        <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <p>© {new Date().getFullYear()} RedFox CRM. All rights reserved.</p>
            {/* Hidden admin entry dot — visible on mobile, hover on desktop */}
            <Link
              href="/admin"
              className="inline-block w-3 h-3 rounded-full bg-gray-700 sm:bg-transparent sm:hover:bg-[#C8392B] transition-colors"
              title="Admin portal"
            />
          </div>
          <div className="flex gap-6">
            <Link href="/landing/privacy" className="text-sm text-gray-500 hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/landing/terms" className="text-sm text-gray-500 hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
    <NewsletterSubscribeModal open={subscribeOpen} onOpenChange={setSubscribeOpen} />
    </>
  );
}
