import type { FAQItem } from '@/lib/blog'

export function normalizeFaqItems(faq: FAQItem[] | undefined | null) {
  if (!Array.isArray(faq)) return []
  return faq
    .map((item) => ({
      question: String(item.question || item.q || '').trim(),
      answer: String(item.answer || item.a || '').trim(),
    }))
    .filter((item) => item.question && item.answer)
}

export function postHasBodyFaq(content: string) {
  return /(?:^|\n)## (?:FAQ|Frequently Asked|Questions)\b/i.test(content)
}
