import { siteConfig } from '@/lib/seo'
import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Legal',
  description: 'Legal information for FrankX.AI - policies, disclaimers, and compliance information.',
}

export default function LegalPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <div className="max-w-3xl mx-auto px-6 py-24">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-8 text-sm"
        >
          &larr; Back to Home
        </Link>

        <h1 className="text-4xl font-bold mb-8">Legal Information</h1>

        <div className="space-y-8">
          {/* Quick Links */}
          <section className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/legal/imprint"
              className="p-6 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.04] hover:border-white/20 transition-all"
            >
              <h3 className="text-lg font-semibold mb-2">Imprint</h3>
              <p className="text-white/60 text-sm">Company registration and contact details.</p>
            </Link>
            <Link
              href="/legal/privacy"
              className="p-6 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.04] hover:border-white/20 transition-all"
            >
              <h3 className="text-lg font-semibold mb-2">Privacy Policy</h3>
              <p className="text-white/60 text-sm">How we collect, use, and protect your data under GDPR.</p>
            </Link>
            <Link
              href="/legal/terms"
              className="p-6 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.04] hover:border-white/20 transition-all"
            >
              <h3 className="text-lg font-semibold mb-2">Terms of Service</h3>
              <p className="text-white/60 text-sm">Terms and conditions for products and services.</p>
            </Link>
            <Link
              href="/legal/refund"
              className="p-6 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.04] hover:border-white/20 transition-all"
            >
              <h3 className="text-lg font-semibold mb-2">Refund Policy</h3>
              <p className="text-white/60 text-sm">Refund and cancellation policy for EU consumers.</p>
            </Link>
            <Link
              href="/licensing"
              className="p-6 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.04] hover:border-white/20 transition-all"
            >
              <h3 className="text-lg font-semibold mb-2">Licensing</h3>
              <p className="text-white/60 text-sm">Commercial licensing for music, research, templates, and methodology.</p>
            </Link>
          </section>

          {/* Business Information */}
          <section className="p-6 rounded-xl border border-white/[0.08] bg-white/[0.03]">
            <h2 className="text-2xl font-semibold mb-4">Business Information</h2>
            <div className="space-y-3 text-white/70">
              <p><strong className="text-white">Registered business:</strong> Starlight Intelligence (Dutch eenmanszaak), proprietor Frank Riemer</p>
              <p><strong className="text-white">Trade name:</strong> FrankX</p>
              <p><strong className="text-white">Location:</strong> Amsterdam, Netherlands</p>
              <p><strong className="text-white">KvK:</strong> 42186809</p>
              <p><strong className="text-white">BTW-id:</strong> NL005565287B89</p>
              <p><strong className="text-white">Contact:</strong>{' '}
                <a href="mailto:frank@frankx.ai" className="text-emerald-400 hover:text-emerald-300">
                  frank@frankx.ai
                </a>
              </p>
              <p><strong className="text-white">Website:</strong>{' '}
                <a href={siteConfig.url} className="text-emerald-400 hover:text-emerald-300">
                  https://frankx.ai
                </a>
              </p>
            </div>
          </section>

          {/* Disclaimers */}
          <section className="p-6 rounded-xl border border-white/[0.08] bg-white/[0.03]">
            <h2 className="text-2xl font-semibold mb-4">Disclaimers</h2>
            <div className="space-y-4 text-white/70">
              <div>
                <h3 className="text-lg font-medium text-white mb-2">Educational Content</h3>
                <p className="text-sm leading-relaxed">
                  Content on this site is for educational and informational purposes only.
                  Results may vary and are not guaranteed.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-medium text-white mb-2">AI-Generated Content</h3>
                <p className="text-sm leading-relaxed">
                  Some content on this site may be created or enhanced using AI tools.
                  All AI-generated content is reviewed and curated.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-medium text-white mb-2">Affiliate Disclosure</h3>
                <p className="text-sm leading-relaxed">
                  Some links on this site may be affiliate links. We may earn a commission
                  if you make a purchase through these links at no extra cost to you.
                </p>
              </div>
            </div>
          </section>

          {/* Copyright */}
          <section className="p-6 rounded-xl border border-white/[0.08] bg-white/[0.03]">
            <h2 className="text-2xl font-semibold mb-4">Copyright</h2>
            <p className="text-white/70 text-sm leading-relaxed">
              &copy; {new Date().getFullYear()} Frank Riemer, trading as FrankX. All rights reserved.
              Unauthorized reproduction, distribution, or modification of any content
              on this website is strictly prohibited without written consent.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
