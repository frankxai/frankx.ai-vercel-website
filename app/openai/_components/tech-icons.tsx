import {
  Activity, AudioLines, Box, Check, FileText, Globe, KeyRound, ListChecks, MessagesSquare, Phone, Scale,
  Server, ShieldCheck, Ticket, UserRound, Vault, VenetianMask, Wrench, type LucideIcon,
} from 'lucide-react'
import { VENDOR_MARKS } from '../_data/vendor-marks'
import type { BlueprintNode, GlyphName } from '../_data/blueprints'

const GLYPHS: Record<GlyphName, LucideIcon> = {
  phone: Phone, key: KeyRound, shield: ShieldCheck, globe: Globe, tool: Wrench, user: UserRound, ticket: Ticket,
  server: Server, vault: Vault, mask: VenetianMask, scale: Scale, list: ListChecks, file: FileText, check: Check,
  chat: MessagesSquare, cube: Box, activity: Activity,
}

/** Decorative: the node name always stands beside it as text. */
export function NodeIcon({ node, size = 22 }: { node: BlueprintNode; size?: number }) {
  if (node.mark) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" focusable="false">
        <path d={VENDOR_MARKS[node.mark]} />
      </svg>
    )
  }
  const Glyph = node.glyph ? GLYPHS[node.glyph] : AudioLines
  if (node.kind === 'openai') return <span className="oa-word" aria-hidden="true">OpenAI</span>
  return <Glyph width={size} height={size} strokeWidth={1.75} aria-hidden="true" />
}
