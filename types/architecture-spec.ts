export type ArchitectureMaturity = 'research' | 'prototype' | 'synthetic' | 'production'

export type ArchitectureNodeKind =
  | 'actor'
  | 'storage'
  | 'gate'
  | 'model'
  | 'verifier'
  | 'edge'

export type ArchitectureEdgeSemantics =
  | 'observed'
  | 'async'
  | 'retry'
  | 'blocked'
  | 'failed'
  | 'proposed'

export type BrandMarkId =
  | 'anthropic'
  | 'openai'
  | 'google'
  | 'cloudflare'
  | 'supabase'
  | 'vercel'
  | 'elevenlabs'
  | 'starlight'
  | 'github'

export interface ArchitectureNode {
  id: string
  label: string
  role: string
  runtime: string
  kind: ArchitectureNodeKind
  stateOwner?: string
  brandMarkId?: BrandMarkId
  x: number
  y: number
}

export interface ArchitectureEdge {
  id: string
  from: string
  to: string
  op: string
  payloadClass: string
  authority: string
  semantics: ArchitectureEdgeSemantics
  curveOffset?: number
  labelOffset?: { dx?: number; dy?: number }
}

export interface ArchitectureBoundary {
  id: string
  label: string
  kind: 'tenant' | 'provider' | 'trust' | 'human-gate'
  x: number
  y: number
  width: number
  height: number
}

export type TraceEventOutcome = 'pass' | 'fail' | 'blocked' | 'retry' | 'rejected' | 'accepted' | 'info'

export interface ArchitectureTraceEvent {
  seq: number
  label: string
  nodeId: string
  edgeId?: string
  outcome: TraceEventOutcome
  timingMs?: number
  detail: string
  receiptRef?: string
}

export interface ArchitectureScenario {
  id: string
  label: string
  kind: 'normal' | 'fault' | 'recovery' | 'ablation'
  summary: string
  events: ArchitectureTraceEvent[]
  measurementIds: string[]
}

export interface ArchitectureMeasurement {
  id: string
  label: string
  value: string
  numerator?: number
  denominator?: number
  unit: string
  sourceRef: string
  checkerRevision: string
  limits: string
}

export interface ArchitectureProvenance {
  sourceSha: string
  verifiedDate: string
  approvedMarks: BrandMarkId[]
  reviewStatus: string
  exportVersion: string
}

export interface ArchitectureSpec {
  id: string
  version: string
  title: string
  maturity: ArchitectureMaturity
  viewBox: { width: number; height: number }
  nodes: ArchitectureNode[]
  edges: ArchitectureEdge[]
  boundaries: ArchitectureBoundary[]
  scenarios: ArchitectureScenario[]
  measurements: ArchitectureMeasurement[]
  provenance: ArchitectureProvenance
}

export interface EvidenceRef {
  id: string
  claim: string
  sourceRef: string
  verifiedDate: string
  status: 'verified' | 'historical-synthetic' | 'synthetic-fixture' | 'unmeasured'
}

export interface CaseStudyDecision {
  decision: string
  constraint: string
  rejectedAlternative: string
  tradeoff: string
}

export interface CaseStudySectionBlock {
  heading: string
  summary: string
  paragraphs: string[]
  bullets?: string[]
  table?: {
    caption: string
    headers: string[]
    rows: string[][]
  }
  codeBlock?: {
    label: string
    language: string
    code: string
  }
}

export interface CaseStudyRelatedLink {
  href: string
  label: string
  description: string
  external?: boolean
}

export interface CaseStudyColophon {
  editorialIdentity: string
  architect: string
  authoringContext: string
  sourceCommit: string
  independentChecker: string
  verifiedDate: string
  evidenceNote: string
}

export interface FlagshipCaseStudy {
  slug: string
  number: '01' | '02' | '03' | '04' | '05'
  title: string
  shortTitle: string
  subtitle: string
  maturity: ArchitectureMaturity
  maturityLabel: string
  maturityNote: string
  primaryAlignment: string[]
  publishedDate: string
  updatedDate: string
  readingMinutes: number
  heroMetric: {
    label: string
    value: string
    context: string
  }
  secondaryMetrics: Array<{ label: string; value: string }>
  leadSummary: string
  failureTraceHighlight: {
    title: string
    summary: string
    outcome: string
    receiptRef?: string
  }
  decisions: CaseStudyDecision[]
  sections: {
    businessProblem: CaseStudySectionBlock
    designConstraints: CaseStudySectionBlock
    architectureDecisions: CaseStudySectionBlock
    workingImplementation: CaseStudySectionBlock
    evaluations: CaseStudySectionBlock
    measuredOutcomes: CaseStudySectionBlock
    limitations: CaseStudySectionBlock
  }
  evidenceRefs: EvidenceRef[]
  spec: ArchitectureSpec
  relatedLinks: CaseStudyRelatedLink[]
  colophon: CaseStudyColophon
  hasDownloadableSpec: boolean
  keywords: string[]
}
