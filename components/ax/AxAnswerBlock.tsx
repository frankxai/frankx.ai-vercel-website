'use client'
import { AX_ANSWER_HTML, AX_JSONLD } from './ax-data'

/**
 * The facts an agent must be able to read without JavaScript, rendered above the
 * fold. Rules AX-R1 and AX-R2, see ops/ax/AX-STANDARD.md.
 */
export function AxAnswerBlock({ className = '' }: { className?: string }) {
  return (
    <>
      <div className={className} dangerouslySetInnerHTML={{ __html: AX_ANSWER_HTML }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: AX_JSONLD }} />
    </>
  )
}
