/**
 * Maps a registry model key to its FrankX deep-dive analysis article slug
 * (under /blog/[slug]). Single source of truth for model ↔ article interlinking,
 * consumed by the LLM Hub model pages and the sitemap.
 *
 * Keyed by registry KEY (the canonical id after normaliseModel), so callers pass
 * the same identifier used for /llm-hub/[slug] routing.
 */
export const MODEL_ARTICLES: Record<string, string> = {
  'gpt-image-2-5-flare': 'chatgpt-images-2-5-creator-founder-workflows',
  'gpt-image-2-5-sunburst': 'chatgpt-images-2-5-creator-founder-workflows',
  'gpt-6-astra': 'gpt-6-astra-ai-architecture-model-economics',
  'gemini-4-argon': 'gemini-4-argon-analysis-2026',
  'claude-fable-5': 'claude-fable-5-analysis-2026',
  'claude-opus-4-8': 'claude-opus-4-8-analysis-2026',
  'gpt-5-5': 'gpt-5-5-analysis-2026',
  'gemini-3-5-pro': 'gemini-3-5-pro-analysis-2026',
  'grok-4-6': 'grok-4-6-analysis-2026',
  'grok-4-3': 'grok-4-3-analysis-2026',
  'deepseek-v4': 'deepseek-v4-analysis-2026',
  'qwen3-7-max': 'qwen3-max-analysis-2026',
  'kimi-k2-6': 'kimi-k2-analysis-2026',
  'gemma-4': 'gemma-3-analysis-2026',
  'llama-4-maverick': 'llama-4-analysis-2026',
  'mistral-large-3': 'mistral-large-3-analysis-2026',
  'gpt-oss': 'gpt-oss-analysis-2026',
  'phi-4': 'phi-analysis-2026',
  // Microsoft MAI models share the in-house-family deep-dive.
  'mai-thinking-1': 'microsoft-mai-frontier-models-2026',
  'mai-image-2-5': 'microsoft-mai-frontier-models-2026',
  'mai-code-1-flash': 'microsoft-mai-frontier-models-2026',
}

/** Returns the deep-dive article slug for a model key, if one exists. */
export function articleForModel(key?: string): string | undefined {
  return key ? MODEL_ARTICLES[key] : undefined
}

export interface ModelPlaybookLinks {
  guideSlug: string
  dropSlug: string
}

export const MODEL_PLAYBOOKS: Record<string, ModelPlaybookLinks> = {
  'claude-opus-5-6': {
    guideSlug: 'claude-opus-5-6-prompting-guide',
    dropSlug: 'claude-opus-5-6-prompt-sheet',
  },
  'kimi-k3-2-flash': {
    guideSlug: 'kimi-k3-2-flash-prompting-guide',
    dropSlug: 'kimi-k3-2-flash-prompt-sheet',
  },
  'glm-5-4': {
    guideSlug: 'glm-5-4-prompting-guide',
    dropSlug: 'glm-5-4-prompt-sheet',
  },
}

/** Returns the canonical prompting guide and /x prompt-sheet drop slugs for a model key. */
export function playbookForModel(key?: string): ModelPlaybookLinks | undefined {
  return key ? MODEL_PLAYBOOKS[key] : undefined
}
