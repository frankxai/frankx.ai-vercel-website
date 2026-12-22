import type { Metadata } from 'next'
import { REFUND_MAILTO } from '@/lib/guarantee'

export const metadata: Metadata = {
  title: 'Refund Policy',
  description: 'Refund and cancellation policy for FrankX digital products and services.',
}

export default function RefundPage() {
  return (
    <article className="prose prose-invert prose-zinc max-w-none">
      <h1 className="text-3xl font-bold text-white mb-2">Refund Policy</h1>
      <p className="text-zinc-500 text-sm mb-8">Effective: October 7, 2026 &bull; Last updated: December 2026</p>

      <Section title="Digital Products (Downloads)">
        <p>Under the EU Consumer Rights Directive, you have a 14-day right of withdrawal for online purchases. However, for digital products with immediate delivery, this right is waived when you:</p>
        <ol>
          <li>Give explicit consent to begin the download/access immediately</li>
          <li>Acknowledge that you lose your right of withdrawal</li>
        </ol>
        <p>This consent is requested during checkout. If you did not waive this right, you may request a refund within 14 days of purchase. FrankX also gives you the longer 30-day window below, whether or not you waived it.</p>
      </Section>

      <Section title="Digital kits and cohorts">
        <p>FrankX digital kits and cohorts carry a 30-day refund window starting on the delivery date or cohort kickoff, never on the pre-sell checkout day. This sits alongside the statutory rights above. Digital kits include the packs, templates and blueprints sold on frankx.ai.</p>
        <p><a href={REFUND_MAILTO} className="text-violet-400">Send this one-line refund email</a>, or reply &ldquo;refund&rdquo; to your receipt. You get the full amount back. You do not have to give a reason or fill in a form, and you can keep the files you downloaded.</p>
      </Section>

      <Section title="Another month for cohort members">
        <p>In week one of a live cohort you and Frank write down the build you want running by the last session, and the checks it has to pass. If it is not passing them by then, you get another month at no extra cost: four weekly group reviews and written feedback on your build.</p>
        <p>To qualify, take part in each weekly session live or by recording, submit each week&apos;s work, and ask within 14 days of the last session. It applies once per seat, to the build agreed in week one. It covers the working build only. It is not a promise of income or business results.</p>
      </Section>

      <Section title="Subscriptions">
        <p>Monthly subscriptions can be cancelled at any time. Cancellation takes effect at the end of your current billing period. No partial refunds are issued for the remaining days of a billing period.</p>
        <p>Annual subscriptions may be refunded within 14 days of purchase or renewal if you have not significantly used the service during that period.</p>
      </Section>

      <Section title="Self-paced Courses and Workshops">
        <p>Live cohorts follow the 30-day window above. The rules here cover self-paced courses and single events.</p>
        <p>Online courses may be refunded within 14 days of purchase if you have accessed less than 25% of the course content. Beyond 25% access, no refund is available.</p>
        <p>Live workshops and events may be refunded up to 7 days before the scheduled date.</p>
      </Section>

      <Section title="Consulting and Coaching">
        <p>Consulting sessions may be rescheduled up to 24 hours before the scheduled time. Cancellations with less than 24 hours notice are non-refundable.</p>
      </Section>

      <Section title="How to Request a Refund">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 mt-3">
          <p className="text-zinc-300 font-medium mb-2">Contact us at:</p>
          <p><a href="mailto:frank@frankx.ai" className="text-violet-400">frank@frankx.ai</a></p>
          <p className="mt-3 text-zinc-500 text-xs">Tell us the product and the email address you bought it with. We aim to respond within 2 business days.</p>
        </div>
      </Section>

      <Section title="Refund Processing">
        <p>Approved refunds are processed within 5-10 business days. The refund will be issued to the original payment method used for the purchase.</p>
      </Section>

      <Section title="Exceptions">
        <p>We reserve the right to refuse refund requests that we reasonably believe are made in bad faith, including but not limited to: repeated purchases and refund requests, or, for self-paced courses, evidence that the course was completed before requesting a refund. Downloading or using a kit does not affect its 30-day window.</p>
      </Section>

      <Section title="Your Consumer Rights">
        <p>This refund policy does not affect your statutory consumer rights under Dutch and EU law. If you believe your consumer rights have been violated, you may contact the{' '}
          <a href="https://www.consuwijzer.nl" target="_blank" rel="noopener noreferrer" className="text-violet-400">
            ConsuWijzer
          </a>{' '}
          (Dutch consumer information portal) or use the{' '}
          <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="text-violet-400">
            EU Online Dispute Resolution platform
          </a>.
        </p>
      </Section>

      <p className="text-zinc-600 text-xs mt-12">Last updated: December 2026</p>
    </article>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold text-zinc-200 mb-3">{title}</h2>
      <div className="text-zinc-400 text-sm leading-relaxed space-y-3">{children}</div>
    </section>
  )
}
