import { slugify } from './calendar.mjs'

const SITE = 'https://www.frankx.ai'

export const DEFAULT_SOURCES = [
  {
    title: 'Graph engineering for reliable AI agents',
    url: `${SITE}/blog/graph-engineering-ai-agents`,
  },
  {
    title: 'Maker and checker verification',
    url: `${SITE}/blog/maker-checker-cross-vendor-agent-verification-2027`,
  },
  {
    title: 'Production agentic AI systems',
    url: `${SITE}/blog/production-agentic-ai-systems`,
  },
]

export const DEFAULT_INTERNAL_LINKS = [
  '/blog/graph-engineering-ai-agents',
  '/blog/maker-checker-cross-vendor-agent-verification-2027',
  '/blog/production-agentic-ai-systems',
]

function paragraph(topic, sources) {
  return [
    `${topic.aeoQuestion} ${topic.title} is a practical question for founders who already run models and now need a repeatable operating method.`,
    `Frank Riemer writes about this as an AI Architect: the useful unit is a workflow with a named owner, a source trail, and a stop condition. The same pattern shows up in [graph engineering](${DEFAULT_INTERNAL_LINKS[0]}), where execution, context, and control stay inspectable.`,
    `A draft that cannot name its sources is not ready. The working notes for this article cite ${sources[0].title} and ${sources[1].title}. A separate checker, described in [maker and checker verification](${DEFAULT_INTERNAL_LINKS[1]}), reviews the result without editing it.`,
    `For a solo founder the architecture choice is usually smaller than a platform rewrite. [Production agentic AI systems](${DEFAULT_INTERNAL_LINKS[2]}) keeps the production constraints visible: tools, memory, evaluation, and recovery.`,
    `The daily job in this repository follows that rule. It researches, drafts, and runs a quality gate. A failed gate holds the post. A passed gate still waits for AUTO_PUBLISH. Dry-run writes the MDX locally and does not commit.`,
  ].join('\n\n')
}

export function buildDeterministicDraft(topic, { date = topic.plannedDate, sources = DEFAULT_SOURCES } = {}) {
  const slug = topic.slug || slugify(topic.title)
  const image = `/images/blog/${slug}-hero.svg`
  const imageAlt = `Diagram for ${topic.title}, showing a founder workflow with sources and a review gate`
  const bodySections = []
  for (let i = 0; i < 8; i += 1) {
    bodySections.push(`## ${i === 0 ? 'Direct answer' : `Working note ${i}`}`)
    bodySections.push(paragraph(topic, sources))
  }
  bodySections.push('## Questions')
  bodySections.push(`### ${topic.aeoQuestion}`)
  bodySections.push(`${topic.title} means a named workflow, cited sources, and a review gate before anything is published.`)
  bodySections.push('### What stays unpublished?')
  bodySections.push('A draft that fails the quality gate stays held for review. The kill switch AUTO_PUBLISH=false also keeps a passing draft unpublished.')

  const content = bodySections.join('\n\n')
  const faq = [
    {
      q: topic.aeoQuestion,
      a: `${topic.title} means a named workflow, cited sources, and a review gate before anything is published.`,
    },
    {
      q: 'What stays unpublished?',
      a: 'A draft that fails the quality gate stays held for review. The kill switch AUTO_PUBLISH=false also keeps a passing draft unpublished.',
    },
  ]
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: topic.title,
    description: topic.aeoQuestion,
    datePublished: date,
    author: {
      '@type': 'Person',
      '@id': `${SITE}/#frank-riemer`,
      name: 'Frank Riemer',
      url: `${SITE}/frank-riemer`,
    },
    mainEntityOfPage: `${SITE}/blog/${slug}`,
  }

  const frontmatter = {
    title: topic.title,
    description: `${topic.aeoQuestion} A practical note for founders building with AI.`,
    date,
    author: 'Frank Riemer',
    category: 'AI Architecture',
    tags: [topic.cluster, 'AI Architect'],
    image,
    imageAlt,
    slug,
    canonical: `${SITE}/blog/${slug}`,
    keywords: [topic.targetQuery],
    tldr: topic.aeoQuestion,
    faq,
    sources,
    schemaJson: schema,
  }

  return { slug, image, imageAlt, frontmatter, content, schema, sources }
}

export function renderMdx(draft) {
  const faqYaml = draft.frontmatter.faq
    .map((item) => `  - q: ${JSON.stringify(item.q)}\n    a: ${JSON.stringify(item.a)}`)
    .join('\n')
  const sourcesYaml = draft.frontmatter.sources
    .map((item) => `  - title: ${JSON.stringify(item.title)}\n    url: ${JSON.stringify(item.url)}`)
    .join('\n')
  return `---
title: ${JSON.stringify(draft.frontmatter.title)}
description: ${JSON.stringify(draft.frontmatter.description)}
date: ${JSON.stringify(draft.frontmatter.date)}
author: "Frank Riemer"
category: "AI Architecture"
tags: ${JSON.stringify(draft.frontmatter.tags)}
image: ${JSON.stringify(draft.frontmatter.image)}
imageAlt: ${JSON.stringify(draft.frontmatter.imageAlt)}
slug: ${JSON.stringify(draft.frontmatter.slug)}
canonical: ${JSON.stringify(draft.frontmatter.canonical)}
keywords: ${JSON.stringify(draft.frontmatter.keywords)}
tldr: ${JSON.stringify(draft.frontmatter.tldr)}
faq:
${faqYaml}
sources:
${sourcesYaml}
schemaJson: ${JSON.stringify(JSON.stringify(draft.schema))}
---

${draft.content}
`
}

export async function draftWithAi(topic, env = process.env) {
  const key = env.AI_GATEWAY_API_KEY || env.OPENAI_API_KEY
  if (!key) return buildDeterministicDraft(topic)

  const baseURL = env.AI_GATEWAY_BASE_URL || 'https://ai-gateway.vercel.sh/v1'
  const response = await fetch(`${baseURL}/chat/completions`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${key}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: env.CONTENT_PIPELINE_MODEL || 'openai/gpt-4.1-mini',
      messages: [
        {
          role: 'user',
          content: [
            'Write a third-person expert article in Markdown.',
            'Byline: Frank Riemer. Do not use first person.',
            `Title: ${topic.title}`,
            `Question: ${topic.aeoQuestion}`,
            'Include at least 800 words and these internal links: /blog/graph-engineering-ai-agents, /blog/maker-checker-cross-vendor-agent-verification-2027, /blog/production-agentic-ai-systems.',
            'No hype words.',
          ].join('\n'),
        },
      ],
    }),
  })
  if (!response.ok) return buildDeterministicDraft(topic)
  const payload = await response.json()
  const text = payload?.choices?.[0]?.message?.content
  const draft = buildDeterministicDraft(topic)
  if (text) draft.content = text
  return draft
}
