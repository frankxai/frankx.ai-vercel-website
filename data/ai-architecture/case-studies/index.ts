import type { FlagshipCaseStudy } from '@/types/architecture-spec'
import { study01EnterpriseAgenticOs } from './study-01-enterprise-agentic-os.ts'
import { study02AgenticEngineeringHarness } from './study-02-agentic-engineering-harness.ts'
import { study03CloudflareNativeDistributedAi } from './study-03-cloudflare-native-distributed-ai.ts'
import { study04EnterpriseAiAdoption } from './study-04-enterprise-ai-adoption.ts'
import { study05MultimodalCreativeIntelligence } from './study-05-multimodal-creative-intelligence.ts'

export const FLAGSHIP_CASE_STUDIES: FlagshipCaseStudy[] = [
  study01EnterpriseAgenticOs,
  study02AgenticEngineeringHarness,
  study03CloudflareNativeDistributedAi,
  study04EnterpriseAiAdoption,
  study05MultimodalCreativeIntelligence,
]

export function getCaseStudyBySlug(slug: string): FlagshipCaseStudy | undefined {
  return FLAGSHIP_CASE_STUDIES.find((study) => study.slug === slug)
}

export function getCaseStudySlugs(): string[] {
  return FLAGSHIP_CASE_STUDIES.map((study) => study.slug)
}
