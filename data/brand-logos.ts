export type BrandTreatment = 'mono' | 'color'

export interface BrandCaseStudy {
  anchor: string
  title: string
  summary: string
  href: string
  cta: string
}

export interface BrandLogo {
  slug: string
  name: string
  logo: string
  brandUrl: string
  treatment: BrandTreatment
  caseStudy: BrandCaseStudy
}

export const brandLogos: BrandLogo[] = [
  {
    slug: 'openai',
    name: 'OpenAI',
    logo: '/images/brands/openai.svg',
    brandUrl: 'https://openai.com',
    treatment: 'mono',
    caseStudy: {
      anchor: 'case-openai',
      title: 'GPT-based intelligence briefs',
      summary: "In this guide I share ChatGPT prompts for drafting, editing, research and image briefs, with links to OpenAI's own pages for current plans and features.",
      href: '/guides/openai-chatgpt-guide',
      cta: 'Read the guide',
    },
  },
  {
    slug: 'anthropic',
    name: 'Anthropic',
    logo: '/images/brands/anthropic.svg',
    brandUrl: 'https://anthropic.com',
    treatment: 'mono',
    caseStudy: {
      anchor: 'case-anthropic',
      title: 'Claude-assisted build reviews',
      summary: "In this guide I show how I use Claude for writing, coding and research synthesis, including Projects and Artifacts, with links to Anthropic's pages for current plans.",
      href: '/guides/claude-anthropic-guide',
      cta: 'Read the full guide',
    },
  },
  {
    slug: 'suno',
    name: 'Suno',
    logo: '/images/brands/suno.svg',
    brandUrl: 'https://suno.ai',
    treatment: 'mono',
    caseStudy: {
      anchor: 'case-suno',
      title: 'Suno music lab rituals',
      summary: 'In this playbook I cover how Suno prompts are built: style descriptions, structure tags, lyric formatting, licensing and distribution.',
      href: '/guides/suno-prompt-playbook',
      cta: 'Open the playbook',
    },
  },
  {
    slug: 'midjourney',
    name: 'Midjourney',
    logo: '/images/brands/midjourney.svg',
    brandUrl: 'https://midjourney.com',
    treatment: 'mono',
    caseStudy: {
      anchor: 'case-midjourney',
      title: 'Visual concepting & storyboards',
      summary: 'In this guide I cover Midjourney prompts for blog headers, social graphics, brand imagery and album art, plus parameters, variations and commercial-use basics.',
      href: '/guides/midjourney-guide',
      cta: 'Read the guide',
    },
  },
  {
    slug: 'perplexity',
    name: 'Perplexity',
    logo: '/images/brands/perplexity.svg',
    brandUrl: 'https://perplexity.ai',
    treatment: 'mono',
    caseStudy: {
      anchor: 'case-perplexity',
      title: 'Research sweeps & source clustering',
      summary: 'In this guide I cover how I use Perplexity to research a topic, fact-check claims against its cited sources, and keep related searches in Collections.',
      href: '/guides/perplexity-ai-guide',
      cta: 'Read the guide',
    },
  },
  {
    slug: 'elevenlabs',
    name: 'ElevenLabs',
    logo: '/images/brands/elevenlabs.svg',
    brandUrl: 'https://elevenlabs.io',
    treatment: 'mono',
    caseStudy: {
      anchor: 'case-elevenlabs',
      title: 'Voice prototypes for creators',
      summary: 'In this guide I cover turning scripts into narration with ElevenLabs: plan and credit costs, voice-cloning consent, voice settings and API use.',
      href: '/guides/elevenlabs-voice-guide',
      cta: 'Read the guide',
    },
  },
]
