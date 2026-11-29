'use client'

import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

interface FAQItem {
  question: string
  answer: string
}

interface VibeOSFAQProps {
  faq: FAQItem[]
}

export default function VibeOSFAQ({ faq }: VibeOSFAQProps) {
  return (
    <section className="relative py-24">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-void via-space to-void" />

      <div className="relative mx-auto max-w-3xl px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Questions about Vibe OS
          </h2>
        </motion.div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {faq.map((item) => (
            <details
              key={item.question}
              name="vibe-os-questions"
              className="group rounded-2xl border border-white/10 bg-white/[0.02] open:border-cyan-500/30 open:bg-cyan-500/5"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-6 font-semibold text-white group-open:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronDown
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-slate-400 group-open:rotate-180 motion-safe:transition-transform"
                />
              </summary>
              <p className="border-t border-white/5 px-6 pb-6 pt-4 leading-relaxed text-white/70">
                {item.answer}
              </p>
            </details>
          ))}
        </div>

        {/* Still Have Questions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 text-center"
        >
          <p className="text-white/50">
            Still have questions?{' '}
            <a
              href="mailto:frank@frankx.ai?subject=Vibe%20OS%20Question"
              className="text-cyan-400 underline-offset-4 transition-colors hover:text-cyan-300 hover:underline"
            >
              Get in touch
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  )
}
