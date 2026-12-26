import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms of service for FrankX.AI - rules and guidelines for using our services.',
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <div className="max-w-3xl mx-auto px-6 py-24">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-8 text-sm"
        >
          &larr; Back to Home
        </Link>

        <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
        <p className="text-white/60 mb-8">Last updated: June 27, 2026</p>

        <div className="prose prose-invert prose-sm max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">Acceptance of Terms</h2>
            <p className="text-white/70 leading-relaxed">
              By accessing and using FrankX.AI, you accept and agree to be bound by these Terms of Service.
              If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Use of Services</h2>
            <p className="text-white/70 leading-relaxed mb-4">You agree to use our services only for lawful purposes and in accordance with these terms. You must not:</p>
            <ul className="list-disc list-inside text-white/70 space-y-2">
              <li>Use the services in any way that violates applicable laws</li>
              <li>Attempt to gain unauthorized access to our systems</li>
              <li>Interfere with or disrupt the services</li>
              <li>Copy, distribute, or modify content without permission</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Intellectual Property</h2>
            <p className="text-white/70 leading-relaxed">
              All content on FrankX.AI, including text, graphics, logos, and software, is the property
              of FrankX.AI or its licensors and is protected by copyright and other intellectual property laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">AI, Scraping, And Training Restrictions</h2>
            <p className="text-white/70 leading-relaxed">
              Public pages may be viewed in a browser. Paid, gated, partner-only, private, downloadable,
              and product materials may not be used for model training, dataset creation, scraping, resale,
              redistribution, or competing products without written permission.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Digital Products</h2>
            <p className="text-white/70 leading-relaxed">
              Digital kits, templates and live cohorts can be refunded within 30 days of delivery or
              kickoff. The <a href="/legal/refund" className="underline underline-offset-4">refund policy</a> sets
              out these terms and the rules for self-paced courses and subscriptions. You receive a license to use purchased content for personal or
              business purposes as outlined in the specific product terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Music, Creative Assets, And Tokens</h2>
            <p className="text-white/70 leading-relaxed">
              Music, art, templates, prompts, books, collectibles, NFTs, tokens, and smart-contract records
              do not grant reuse, copyright, trademark, revenue, royalty, or ownership rights unless explicit
              written terms say so.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Disclaimer</h2>
            <p className="text-white/70 leading-relaxed">
              Services are provided &ldquo;as is&rdquo; without warranties of any kind. We do not guarantee
              that services will be uninterrupted or error-free.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Limitation of Liability</h2>
            <p className="text-white/70 leading-relaxed">
              FrankX.AI shall not be liable for any indirect, incidental, special, or consequential damages
              arising from your use of our services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Changes to Terms</h2>
            <p className="text-white/70 leading-relaxed">
              We may update these terms from time to time. Continued use of our services after changes
              constitutes acceptance of the new terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Contact</h2>
            <p className="text-white/70 leading-relaxed">
              Questions about these terms? Contact us at{' '}
              <a href="mailto:frank@frankx.ai" className="text-emerald-400 hover:text-emerald-300">
                frank@frankx.ai
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
