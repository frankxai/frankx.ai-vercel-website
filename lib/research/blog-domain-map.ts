/**
 * Maps blog article slugs to related research domain slugs.
 * Used by RelatedResearch component to auto-generate cross-links.
 * Add new entries when publishing articles that relate to research domains.
 */
export const blogDomainMap: Record<string, string[]> = {
  'cost-per-verified-outcome-multi-model-routing-2027': ['quality-adjusted-ai-economics', 'ai-model-strategy', 'agentic-evals', 'enterprise-ai-coe-operating-models'],
  'maker-checker-cross-vendor-agent-verification-2027': ['agentic-evals', 'multi-agent-systems', 'ai-security', 'production-patterns'],
  'best-local-llm-2026': ['ai-model-strategy', 'production-patterns'],
  'ai-video-generation-2026-sora-runway-kling-veo': ['autonomous-creative-studios-multimodal', 'ai-creative-tools'],
  'llm-gateway-architecture-guide': ['ai-model-strategy', 'production-patterns', 'quality-adjusted-ai-economics'],
  'apify-mcp-vs-actor-api': ['mcp-ecosystem-tool-calling', 'production-patterns'],
  'graph-engineering-ai-agents': ['multi-agent-systems', 'agentic-evals', 'production-patterns'],
  'context-compression-memory-vault-systems': ['multi-agent-systems', 'production-patterns'],
  'mcp-protocol-production-architecture-2026': ['mcp-ecosystem', 'ai-security', 'production-patterns'],
  'skills-vs-agents-vs-prompts-vs-mcp': ['mcp-ecosystem', 'multi-agent-systems', 'prompt-engineering'],
  'cost-per-verified-outcome-infrastructure-roi': ['quality-adjusted-ai-economics', 'enterprise-ai-coe-operating-models'],
  'ai-infrastructure-blackwell-lpu-ai-factories-2026': ['enterprise-ai', 'quality-adjusted-ai-economics'],
  'outcome-receipts-ai-agents-2026': ['agentic-evals', 'ai-security'],
  'managed-ai-agent-team-cost-2026': ['quality-adjusted-ai-economics', 'enterprise-ai-coe-operating-models'],
  'privacy-first-analytics-cloudflare-2026': ['ai-security', 'production-patterns'],
  'gpt-6-astra-chatgpt-work-codex-founders': ['agentic-product-development', 'coding-agents-full-stack', 'quality-adjusted-ai-economics'],
  'gpt-6-astra-for-content-creators': ['autonomous-creative-studios-multimodal', 'creator-economy-ai-monetization', 'mcp-ecosystem-tool-calling'],
  'gpt-6-astra-ai-architecture-model-economics': ['agentic-evals', 'enterprise-ai-coe-operating-models', 'quality-adjusted-ai-economics'],
  'build-fine-tune-or-buy-ai-model': ['ai-model-strategy', 'model-arena', 'agentic-evals', 'enterprise-ai', 'production-patterns'],
  'agentic-creator-os-complete-guide': ['multi-agent-systems', 'production-patterns'],
  'agentic-creator-os': ['multi-agent-systems', 'production-patterns', 'prompt-engineering'],
  'agentic-workflows-save-hours': ['production-patterns', 'ai-personal-productivity'],
  'creator-intelligence-systems-2026': ['ai-personal-productivity', 'creator-economy-ai'],
  'getting-started-agentic-creator-os': ['production-patterns', 'coding-assistants'],
  'golden-age-of-intelligence': ['enterprise-ai', 'multi-agent-systems'],
  'production-agentic-ai-systems': ['enterprise-ai', 'production-patterns'],
  'production-llm-agents-oci-part-1-architecture': ['enterprise-ai', 'production-patterns'],
  'production-llm-agents-oci-part-2-agent-patterns': ['multi-agent-systems', 'production-patterns'],
  'production-llm-agents-oci-part-3-operating-model': ['enterprise-ai', 'production-patterns'],
  'claude-code-2-1-mcp-revolution': ['mcp-ecosystem', 'coding-assistants'],
  'claude-opus-4-6-analysis-2026': ['generative-ai', 'coding-assistants'],
  'multi-agent-orchestration-patterns-2026': ['multi-agent-systems', 'production-patterns'],
  'observability-stack-multi-agent-systems-2026': ['multi-agent-systems', 'production-patterns'],
  'oracle-genai-agents-vs-langgraph-crewai-2026': ['enterprise-ai', 'multi-agent-systems'],
  'ultimate-guide-ai-coding-agents-2026': ['coding-assistants', 'mcp-ecosystem'],
  'prompt-engineering-mastery-workshop': ['prompt-engineering', 'ai-personal-productivity'],
  'building-research-intelligence-system': ['production-patterns', 'multi-agent-systems'],
  'agentic-ai-roadmap-2026': ['enterprise-ai', 'multi-agent-systems'],
  'what-is-agentic-ai': ['multi-agent-systems', 'production-patterns'],
  'mcp-server-architecture-workshop': ['mcp-ecosystem', 'production-patterns'],
  'mcp-server-integration-guide': ['mcp-ecosystem', 'coding-assistants'],
  'enterprise-agent-roadmap': ['enterprise-ai', 'multi-agent-systems'],
  'agentic-seo-publishing-masterplan': ['production-patterns', 'creator-economy-ai'],
  'acos-enterprise-deployment-guide': ['enterprise-ai', 'production-patterns'],
  'ai-guide-for-families-and-professionals': ['ai-adoption'],
  'intelligence-revolution-2025': ['enterprise-ai', 'ai-adoption'],
  'nvidia-ces-2026-physical-ai-revolution': ['generative-ai'],
  'agentic-ai-roadmap-2025': ['enterprise-ai', 'multi-agent-systems'],
  'production-agent-patterns-7-pillars': ['enterprise-ai', 'production-patterns'],
  'swarm-intelligence-multi-agent-orchestration': ['multi-agent-systems', 'production-patterns'],
  'build-your-own-jarvis-claude-code': ['coding-assistants', 'ai-personal-productivity'],
  'seo-aeo-optimization-acos': ['production-patterns', 'creator-economy-ai'],
  'ai-coe-launch': ['enterprise-ai', 'production-patterns'],
  'agi-2026-opportunities-students-creators': ['generative-ai', 'ai-adoption'],
  'production-agent-patterns-aws-bedrock': ['enterprise-ai', 'production-patterns'],
  'suno-music-production-workflow': ['ai-creative-tools', 'creator-economy-ai'],
  'suno-prompt-engineering-complete-guide': ['prompt-engineering', 'ai-creative-tools'],
  'building-custom-skills-acos': ['coding-assistants', 'production-patterns'],
  'agent-feed-privacy-first-ai-transparency': ['enterprise-ai', 'ai-security'],
}

export function getRelatedDomainsForBlog(slug: string): string[] {
  return blogDomainMap[slug] || []
}

/**
 * Curated bidirectional mapping from Research Hub slugs back to owning,
 * indexed editorial /blog/[slug] field guides and benchmarks.
 */
export const hubFeaturedBlogSlugs: Record<string, string[]> = {
  'agentic-systems': [
    'maker-checker-cross-vendor-agent-verification-2027',
    'graph-engineering-ai-agents',
    'mcp-protocol-production-architecture-2026',
    'build-your-own-jarvis-claude-code',
    'context-compression-memory-vault-systems',
    'subagent-swarm-orchestration-fsm-2026',
  ],
  'frontier-ai': [
    'cost-per-verified-outcome-multi-model-routing-2027',
    'build-fine-tune-or-buy-ai-model',
    'best-local-llm-2026',
    'gpt-6-astra-ai-architecture-model-economics',
    'gemini-4-argon-analysis-2026',
    'deepseek-v4-analysis-2026',
  ],
  'agentic-products': [
    'ai-video-generation-2026-sora-runway-kling-veo',
    'suno-prompt-engineering-complete-guide',
    'gpt-6-astra-for-content-creators',
    'chatgpt-images-2-5-creator-founder-workflows',
    'apify-mcp-vs-actor-api',
  ],
  'enterprise-governance': [
    'cost-per-verified-outcome-multi-model-routing-2027',
    'maker-checker-cross-vendor-agent-verification-2027',
    'production-llm-agents-oci-part-1-architecture',
    'production-llm-agents-oci-part-2-agent-patterns',
    'production-llm-agents-oci-part-3-operating-model',
    'outcome-receipts-ai-agents-2026',
  ],
  'ai-infrastructure': [
    'ai-infrastructure-blackwell-lpu-ai-factories-2026',
    'llm-gateway-architecture-guide',
    'lpu-wafer-scale-inference-economics-2026',
    'hyperscaler-ai-cloud-matrix-2026',
    'best-local-llm-2026',
    'ai-compute-stack-guide-october-2026',
  ],
  'reality-architecture': [
    'build-proof-before-you-send-the-cv-2026',
    'founder-ai-stack-mobile-to-production',
    'voice-prompting-for-ai-architects',
  ],
  'quantum-technology': [
    'ai-infrastructure-blackwell-lpu-ai-factories-2026',
    'ai-compute-stack-guide-october-2026',
  ],
}

export function getBlogSlugsForHub(hubSlug: string): string[] {
  return hubFeaturedBlogSlugs[hubSlug] || []
}
