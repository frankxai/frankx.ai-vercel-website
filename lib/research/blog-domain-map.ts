/**
 * Maps blog article slugs to related research domain slugs.
 * Used by RelatedResearch component to auto-generate cross-links.
 * Add new entries when publishing articles that relate to research domains.
 */
export const blogDomainMap: Record<string, string[]> = {
  'eval-driven-agent-harnesses-2027': ['agentic-evals', 'agentic-evals-swe-bench-trajectories', 'multi-agent-orchestration-swarms', 'human-in-the-loop-governance'],
  'context-engineering-memory-budgets-2027': ['agentic-memory-architectures', 'context-engineering-long-context', 'ai-inference-optimization-runtimes', 'quality-adjusted-ai-economics'],
  'cost-per-verified-outcome-multi-model-routing-2027': ['quality-adjusted-ai-economics', 'ai-model-strategy', 'agentic-evals', 'enterprise-ai-coe-operating-models'],
  'maker-checker-cross-vendor-agent-verification-2027': ['agentic-evals', 'multi-agent-orchestration-swarms', 'ai-security-threat-modeling-owasp', 'human-in-the-loop-governance'],
  'best-local-llm-2026': ['ai-model-strategy', 'ai-inference-optimization-runtimes'],
  'ai-video-generation-2026-sora-runway-kling-veo': ['autonomous-creative-studios-multimodal', 'diffusion-transformers-neural-video'],
  'llm-gateway-architecture-guide': ['ai-model-strategy', 'ai-inference-optimization-runtimes', 'quality-adjusted-ai-economics'],
  'apify-mcp-vs-actor-api': ['mcp-ecosystem-tool-calling', 'agentic-product-development'],
  'graph-engineering-ai-agents': ['multi-agent-orchestration-swarms', 'agentic-evals', 'agentic-product-development'],
  'context-compression-memory-vault-systems': ['multi-agent-orchestration-swarms', 'agentic-memory-architectures'],
  'mcp-protocol-production-architecture-2026': ['mcp-ecosystem-tool-calling', 'mcp-enterprise-security-governance', 'agentic-product-development'],
  'skills-vs-agents-vs-prompts-vs-mcp': ['mcp-ecosystem-tool-calling', 'multi-agent-orchestration-swarms', 'intent-architecture-semantic-compilers'],
  'cost-per-verified-outcome-infrastructure-roi': ['quality-adjusted-ai-economics', 'enterprise-ai-coe-operating-models'],
  'ai-infrastructure-blackwell-lpu-ai-factories-2026': ['ai-factories-megawatt-datacenters', 'gpu-architecture-blackwell-rubin', 'quality-adjusted-ai-economics'],
  'outcome-receipts-ai-agents-2026': ['agentic-evals', 'ai-security-threat-modeling-owasp'],
  'managed-ai-agent-team-cost-2026': ['quality-adjusted-ai-economics', 'enterprise-ai-coe-operating-models'],
  'privacy-first-analytics-cloudflare-2026': ['ai-security-threat-modeling-owasp', 'agentic-product-development'],
  'gpt-6-astra-chatgpt-work-codex-founders': ['agentic-product-development', 'coding-agents-full-stack', 'quality-adjusted-ai-economics'],
  'gpt-6-astra-for-content-creators': ['autonomous-creative-studios-multimodal', 'creator-economy-ai-monetization', 'mcp-ecosystem-tool-calling'],
  'gpt-6-astra-ai-architecture-model-economics': ['agentic-evals', 'enterprise-ai-coe-operating-models', 'quality-adjusted-ai-economics'],
  'build-fine-tune-or-buy-ai-model': ['ai-model-strategy', 'frontier-reasoning-models', 'agentic-evals', 'enterprise-ai-coe-operating-models', 'agentic-product-development'],
  'agentic-creator-os-complete-guide': ['multi-agent-orchestration-swarms', 'agentic-product-development'],
  'agentic-creator-os': ['multi-agent-orchestration-swarms', 'agentic-product-development', 'intent-architecture-semantic-compilers'],
  'agentic-workflows-save-hours': ['agentic-product-development', 'agentic-life-architecture'],
  'creator-intelligence-systems-2026': ['agentic-life-architecture', 'creator-economy-ai-monetization'],
  'getting-started-agentic-creator-os': ['agentic-product-development', 'coding-agents-full-stack'],
  'golden-age-of-intelligence': ['enterprise-ai-coe-operating-models', 'multi-agent-orchestration-swarms'],
  'production-agentic-ai-systems': ['enterprise-ai-coe-operating-models', 'agentic-product-development'],
  'production-llm-agents-oci-part-1-architecture': ['enterprise-ai-coe-operating-models', 'oci-superclusters-cloud-ai-infra'],
  'production-llm-agents-oci-part-2-agent-patterns': ['multi-agent-orchestration-swarms', 'agentic-product-development'],
  'production-llm-agents-oci-part-3-operating-model': ['enterprise-ai-coe-operating-models', 'human-in-the-loop-governance'],
  'claude-code-2-1-mcp-revolution': ['mcp-ecosystem-tool-calling', 'coding-agents-full-stack'],
  'claude-opus-4-6-analysis-2026': ['frontier-reasoning-models', 'coding-agents-full-stack'],
  'multi-agent-orchestration-patterns-2026': ['multi-agent-orchestration-swarms', 'agentic-product-development'],
  'observability-stack-multi-agent-systems-2026': ['multi-agent-orchestration-swarms', 'agentic-life-observatory'],
  'oracle-genai-agents-vs-langgraph-crewai-2026': ['enterprise-ai-coe-operating-models', 'multi-agent-orchestration-swarms'],
  'ultimate-guide-ai-coding-agents-2026': ['coding-agents-full-stack', 'mcp-ecosystem-tool-calling'],
  'prompt-engineering-mastery-workshop': ['intent-architecture-semantic-compilers', 'agentic-life-architecture'],
  'building-research-intelligence-system': ['agentic-product-development', 'multi-agent-orchestration-swarms'],
  'agentic-ai-roadmap-2026': ['enterprise-ai-coe-operating-models', 'multi-agent-orchestration-swarms'],
  'what-is-agentic-ai': ['multi-agent-orchestration-swarms', 'agentic-product-development'],
  'mcp-server-architecture-workshop': ['mcp-ecosystem-tool-calling', 'agentic-product-development'],
  'mcp-server-integration-guide': ['mcp-ecosystem-tool-calling', 'coding-agents-full-stack'],
  'enterprise-agent-roadmap': ['enterprise-ai-coe-operating-models', 'multi-agent-orchestration-swarms'],
  'agentic-seo-publishing-masterplan': ['agentic-content-ops-flywheel', 'creator-economy-ai-monetization'],
  'acos-enterprise-deployment-guide': ['enterprise-ai-coe-operating-models', 'agentic-product-development'],
  'ai-guide-for-families-and-professionals': ['executive-ai-decision-frameworks'],
  'intelligence-revolution-2025': ['enterprise-ai-coe-operating-models', 'executive-ai-decision-frameworks'],
  'nvidia-ces-2026-physical-ai-revolution': ['embodied-physical-ai-world-models', 'frontier-reasoning-models'],
  'agentic-ai-roadmap-2025': ['enterprise-ai-coe-operating-models', 'multi-agent-orchestration-swarms'],
  'production-agent-patterns-7-pillars': ['enterprise-ai-coe-operating-models', 'agentic-product-development'],
  'swarm-intelligence-multi-agent-orchestration': ['multi-agent-orchestration-swarms', 'agentic-product-development'],
  'build-your-own-jarvis-claude-code': ['coding-agents-full-stack', 'agentic-life-architecture'],
  'seo-aeo-optimization-acos': ['agentic-content-ops-flywheel', 'creator-economy-ai-monetization'],
  'ai-coe-launch': ['enterprise-ai-coe-operating-models', 'agentic-product-development'],
  'agi-2026-opportunities-students-creators': ['frontier-reasoning-models', 'executive-ai-decision-frameworks'],
  'production-agent-patterns-aws-bedrock': ['enterprise-ai-coe-operating-models', 'agentic-product-development'],
  'suno-music-production-workflow': ['autonomous-creative-studios-multimodal', 'creator-economy-ai-monetization'],
  'suno-prompt-engineering-complete-guide': ['intent-architecture-semantic-compilers', 'autonomous-creative-studios-multimodal'],
  'building-custom-skills-acos': ['agent-skills-frameworks-l0-l5', 'coding-agents-full-stack'],
  'agent-feed-privacy-first-ai-transparency': ['enterprise-ai-coe-operating-models', 'ai-security-threat-modeling-owasp'],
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
    'eval-driven-agent-harnesses-2027',
    'context-engineering-memory-budgets-2027',
    'maker-checker-cross-vendor-agent-verification-2027',
    'graph-engineering-ai-agents',
    'mcp-protocol-production-architecture-2026',
    'build-your-own-jarvis-claude-code',
    'context-compression-memory-vault-systems',
    'subagent-swarm-orchestration-fsm-2026',
  ],
  'frontier-ai': [
    'cost-per-verified-outcome-multi-model-routing-2027',
    'eval-driven-agent-harnesses-2027',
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
    'eval-driven-agent-harnesses-2027',
    'production-llm-agents-oci-part-1-architecture',
    'production-llm-agents-oci-part-2-agent-patterns',
    'production-llm-agents-oci-part-3-operating-model',
    'outcome-receipts-ai-agents-2026',
  ],
  'ai-infrastructure': [
    'context-engineering-memory-budgets-2027',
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
