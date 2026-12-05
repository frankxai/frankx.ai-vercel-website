import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy policy for FrankX.AI - how we collect, use, and protect your data.',
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white">
      <div className="max-w-3xl mx-auto px-6 py-24">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-8 text-sm"
        >
          &larr; Back to Home
        </Link>

        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
        <p className="text-white/60 mb-8">Last updated: December 2026</p>

        <div className="prose prose-invert prose-sm max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">Overview</h2>
            <p className="text-white/70 leading-relaxed">
              Frank Riemer, proprietor of Starlight Intelligence, a Dutch eenmanszaak in Amsterdam trading as FrankX, is the controller for this website. See the <Link href="/legal/imprint">business imprint</Link> for registration and contact details.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Information We Collect</h2>
            <p className="text-white/70 leading-relaxed mb-4">We may collect the following types of information:</p>
            <ul className="list-disc list-inside text-white/70 space-y-2">
              <li>Email address (when you request a resource, subscribe to the newsletter, or make a purchase)</li>
              <li>Name and assessment answers when you ask us to email a diagnostic result</li>
              <li>Aggregate page-view data (page path, referrer category, browser, device, and approximate region)</li>
              <li>Counts of free resource download redirects (resource and time, without an email or browser identifier)</li>
              <li>Performance data (such as Core Web Vitals)</li>
              <li>Payment information (processed securely through third-party providers)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Website Measurement</h2>
            <p className="text-white/70 leading-relaxed mb-4">
              We use Vercel Web Analytics for aggregate traffic measurement and Vercel Speed Insights for
              performance measurement. Vercel Web Analytics does not use cookies and does not create a profile
              that follows you across websites or days.
            </p>
            <p className="text-white/70 leading-relaxed">
              Before a Web Analytics page view is sent, this site removes query strings and URL fragments.
              It also suppresses Web Analytics events when your browser sends a Do Not Track signal. We do not
              load optional marketing analytics on the current site because there is no visitor consent control.
            </p>
            <p className="mt-4 text-white/70 leading-relaxed">
              We also count free resource download redirects. These records contain the resource and time,
              without an email address or browser identifier. A random link-attempt token prevents duplicate
              counts, expires after one hour, and is not saved in the download record. We skip these counts
              when your browser sends Do Not Track or Global Privacy Control. Short-lived rate limits use your
              network address to protect this route from abuse; it is not saved in the download record.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">How We Use Your Information</h2>
            <ul className="list-disc list-inside text-white/70 space-y-2">
              <li>To provide and improve our services</li>
              <li>To send newsletters and updates (with your consent)</li>
              <li>To generate and deliver a transactional assessment result you request</li>
              <li>To send one product-research invitation only when you explicitly opt in</li>
              <li>To process transactions</li>
              <li>To analyze website usage and optimize user experience</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Third-Party Services</h2>
            <p className="text-white/70 leading-relaxed">
              We use Vercel for hosting and the aggregate measurement described above, Resend for newsletter
              subscriptions and delivery, and payment processors when you choose to make a purchase. These
              services process only the information needed for their role and maintain their own privacy terms.
            </p>
            <p className="mt-4 text-white/70 leading-relaxed">
              For the Expert Authority diagnostic, your answers are used to compute and email your result. They
              are not added to a public response dataset or newsletter. Frank receives your name, email, and
              answers only when you select the optional research-invitation consent.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Legal bases and retention</h2>
            <p className="text-white/70 leading-relaxed">
              We use consent for newsletter and optional research messages, contract performance or steps
              you request before a contract for order and delivery processing, and legal obligation for
              records the law requires. We rely on legitimate interests for proportionate site security,
              responding to general enquiries and aggregate audience or performance measurement.
            </p>
            <p className="text-white/70 leading-relaxed">
              We keep subscriber details while the subscription is active. Order records follow legal
              recordkeeping requirements. Support, assessment delivery, and security records are kept for
              the relevant request, follow-up, or abuse-prevention purpose. Provider-held analytics and
              delivery records follow the settings of the service in use.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Your Rights</h2>
            <p className="text-white/70 leading-relaxed">
              For privacy requests, <a href="mailto:frank@frankx.ai?subject=FrankX%20privacy%20request">email Frank Riemer</a>. You can request access, correction, erasure, restriction or portability where applicable, object to processing, or withdraw consent. You may lodge a complaint with the <a href="https://www.autoriteitpersoonsgegevens.nl/">Dutch Data Protection Authority</a>.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Contact</h2>
            <p className="text-white/70 leading-relaxed">
              For questions about this privacy policy, email us at{' '}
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
