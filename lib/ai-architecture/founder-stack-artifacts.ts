import type { FounderRecommendation } from './founder-stack-data'

export interface ExportArtifact {
  id: 'compose' | 'litellm' | 'credits'
  label: string
  filename: string
  language: string
  content: string
}

export function generateCloudInitCompose(rec: FounderRecommendation): string {
  const isGame = rec.archetype.id === 'game-studio'
  const isEval = rec.archetype.id === 'eval-lab'
  const hostNote =
    rec.phase.id === 'phase-3-scale'
      ? 'Hetzner EX44 (EUR 44/mo) / GEX44'
      : 'OVHcloud / UpCloud Startup Credits -> Hetzner EX44 portable exit'

  const extraService = isGame
    ? `
  # Game telemetry & deterministic match audit sink (pair with OVH Game VAC UDP host)
  game-match-relay:
    image: ghcr.io/open-telemetry/opentelemetry-collector-contrib:0.114.0
    restart: unless-stopped
    networks: [sovereign_net]`
    : isEval
      ? `
  # Self-hosted OpenAI-compatible vLLM server (Hetzner GEX44 20GB Ada / GEX130 48GB Ada)
  vllm-sovereign:
    image: vllm/vllm-openai:latest
    command: ["--model", "Qwen/Qwen2.5-Coder-14B-Instruct-AWQ", "--port", "8000"]
    ports: ["127.0.0.1:8000:8000"]
    restart: unless-stopped
    networks: [sovereign_net]`
      : `
  # Hardened autonomous agent worker (cap_drop ALL + read_only rootfs)
  openclaw-worker:
    image: alpine:3.20
    command: ["sleep", "infinity"]
    read_only: true
    security_opt: ["no-new-privileges:true"]
    cap_drop: ["ALL"]
    environment:
      OPENAI_API_BASE: "http://litellm:4000/v1"
      OPENCLAW_ALLOW_COMMUNITY_AUTO_LOAD: "false"
    restart: unless-stopped
    networks: [sovereign_net]`

  return `# ${rec.archetype.label} — ${rec.phase.label}
# Target host: ${hostNote}
# Bind internal ops strictly to loopback or Tailscale IP (OPS_BIND_IP=100.x.x.x)

networks:
  sovereign_net:
    driver: bridge

services:
  langfuse-postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: langfuse
      POSTGRES_PASSWORD: \${LANGFUSE_DB_PASSWORD:?set LANGFUSE_DB_PASSWORD}
      POSTGRES_DB: langfuse
    volumes: ["./data/langfuse-pg:/var/lib/postgresql/data"]
    restart: unless-stopped
    networks: [sovereign_net]

  langfuse:
    image: langfuse/langfuse:2
    depends_on: [langfuse-postgres]
    ports: ["\${OPS_BIND_IP:-127.0.0.1}:3000:3000"]
    environment:
      DATABASE_URL: "postgresql://langfuse:\${LANGFUSE_DB_PASSWORD}@langfuse-postgres:5432/langfuse"
      NEXTAUTH_SECRET: \${LANGFUSE_NEXTAUTH_SECRET:?set LANGFUSE_NEXTAUTH_SECRET}
      SALT: \${LANGFUSE_SALT:?set LANGFUSE_SALT}
    restart: unless-stopped
    networks: [sovereign_net]

  litellm:
    image: ghcr.io/berriai/litellm:main-latest
    ports: ["\${INFERENCE_BIND_IP:-127.0.0.1}:4000:4000"]
    volumes: ["./litellm.config.yaml:/app/config.yaml:ro"]
    command: ["--config", "/app/config.yaml", "--port", "4000"]
    environment:
      LITELLM_MASTER_KEY: \${LITELLM_MASTER_KEY:?set LITELLM_MASTER_KEY}
      LANGFUSE_PUBLIC_KEY: \${LANGFUSE_PUBLIC_KEY:-}
      LANGFUSE_SECRET_KEY: \${LANGFUSE_SECRET_KEY:-}
    restart: unless-stopped
    networks: [sovereign_net]${extraService}
`
}

export function generateLiteLlmRoutingConfig(rec: FounderRecommendation): string {
  const hasVc = rec.fundingTrack === 'partner-or-vc'
  const creditRoutes = hasVc
    ? `
  - model_name: frontier-credit-vertex
    litellm_params:
      model: vertex_ai/gemini-2.5-pro
      vertex_project: \${GOOGLE_CLOUD_PROJECT}
      vertex_location: us-central1

  - model_name: frontier-credit-bedrock
    litellm_params:
      model: bedrock/anthropic.claude-sonnet-4-5
      aws_region_name: eu-central-1`
    : `
  - model_name: azure-standard-credit
    litellm_params:
      model: azure/gpt-4.1-mini
      api_base: \${AZURE_OPENAI_ENDPOINT}
      api_key: \${AZURE_OPENAI_API_KEY}`

  return `# LiteLLM unified OpenAI-compatible router for ${rec.archetype.label}
# Expose one contract at http://127.0.0.1:4000/v1/chat/completions
# Note: Do not route unbudgeted traffic to Cloudflare Workers AI (excluded from credits Dec 2026)

model_list:
  - model_name: sovereign-coder
    litellm_params:
      model: openai/Qwen/Qwen2.5-Coder-14B-Instruct-AWQ
      api_base: \${HETZNER_VLLM_BASE_URL:-http://127.0.0.1:8000/v1}
      api_key: \${HETZNER_VLLM_API_KEY:-not-needed}

  - model_name: eu-open-frontier
    litellm_params:
      model: openai/qwen-3-coder
      api_base: https://api.scaleway.ai/v1
      api_key: \${SCW_SECRET_KEY}${creditRoutes}

litellm_settings:
  success_callback: ["langfuse"]
  failure_callback: ["langfuse"]
  drop_params: true
  request_timeout: 60

general_settings:
  master_key: os.environ/LITELLM_MASTER_KEY
`
}

export function generateCreditsRoadmapMarkdown(rec: FounderRecommendation): string {
  const trackLabel =
    rec.fundingTrack === 'bootstrapped-zero-eq'
      ? 'Bootstrapped (0% Equity)'
      : 'Partner / Accelerator / VC-Backed'

  const lines = [
    `# ${rec.archetype.label} — Sovereign Stack & Credits Roadmap`,
    '',
    `- **Operating phase:** ${rec.phase.label} (${rec.phase.horizon})`,
    `- **Capital track:** ${trackLabel}`,
    `- **Estimated Year-1 credit-funded floor:** EUR ${rec.phase.creditYearOneMonthlyEur}/mo (vs ~$${rec.phase.paasMonthlyUsd}/mo default hyperscaler PaaS)`,
    `- **Permanent Hetzner exit floor:** EUR ${rec.phase.hetznerPermanentMonthlyEur}/mo`,
    '',
    '## Stack layers',
    ...rec.stackLayers.map((l) => `- **${l.layer}:** ${l.pick} — ${l.reason}`),
    '',
    '## Eligible startup credits & SKU cash-traps to block',
    ...rec.recommendedCredits.map(
      (c) => `- **${c.name}** (${c.valueLabel}) — Use for: ${c.useFor} | Block trap: ${c.cashTrap}`
    ),
    '',
    '## 90-day execution checklist',
    ...rec.ninetyDayChecklist.map((s) => `- [ ] ${s}`),
    '',
  ]
  return lines.join('\n')
}

export function buildPlannerExportArtifacts(rec: FounderRecommendation): ExportArtifact[] {
  return [
    {
      id: 'compose',
      label: 'docker-compose.sovereign.yaml',
      filename: `docker-compose.${rec.archetype.id}.yaml`,
      language: 'yaml',
      content: generateCloudInitCompose(rec),
    },
    {
      id: 'litellm',
      label: 'litellm.config.yaml',
      filename: `litellm.${rec.archetype.id}.yaml`,
      language: 'yaml',
      content: generateLiteLlmRoutingConfig(rec),
    },
    {
      id: 'credits',
      label: 'credits-roadmap.md',
      filename: `credits-roadmap.${rec.archetype.id}.md`,
      language: 'markdown',
      content: generateCreditsRoadmapMarkdown(rec),
    },
  ]
}
