import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from 'cloudflare:workers'

type Env = {
  CONTENT_PIPELINE: Workflow
  HERO_BUCKET: R2Bucket
  AUTO_PUBLISH: string
  DRY_RUN: string
  SUPABASE_URL: string
  SUPABASE_SERVICE_ROLE_KEY: string
  AI_GATEWAY_API_KEY: string
  GITHUB_TOKEN: string
  GITHUB_OWNER: string
  GITHUB_REPO: string
  INDEXNOW_KEY: string
  SITE_ORIGIN: string
}

type Topic = {
  id: string
  title: string
  slug: string
  planned_date: string
  aeo_question: string
  target_query: string
  cluster_id: string
}

async function supabase(env: Env, path: string, init: RequestInit = {}) {
  const response = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'content-type': 'application/json',
      prefer: 'return=representation',
      ...(init.headers || {}),
    },
  })
  if (!response.ok) {
    throw new Error(`supabase ${path} ${response.status}`)
  }
  return response.json()
}

export class ContentPipelineWorkflow extends WorkflowEntrypoint<Env> {
  async run(_event: WorkflowEvent<unknown>, step: WorkflowStep) {
    const dryRun = this.env.DRY_RUN !== 'false'
    const autoPublish = this.env.AUTO_PUBLISH === 'true'

    const topic = await step.do('pick next due topic', async () => {
      const today = new Date().toISOString().slice(0, 10)
      const rows = (await supabase(
        this.env,
        `topics?status=eq.queued&planned_date=lte.${today}&order=planned_date.asc&limit=1`,
      )) as Topic[]
      return rows[0] || null
    })

    if (!topic) return { status: 'idle' }

    const research = await step.do('research cited sources', async () => {
      const origin = this.env.SITE_ORIGIN
      return [
        { title: 'Graph engineering', url: `${origin}/blog/graph-engineering-ai-agents` },
        { title: 'Maker checker', url: `${origin}/blog/maker-checker-cross-vendor-agent-verification-2027` },
        { title: 'Production agents', url: `${origin}/blog/production-agentic-ai-systems` },
      ]
    })

    const draft = await step.do('draft article', async () => {
      const response = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${this.env.AI_GATEWAY_API_KEY}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'openai/gpt-4.1-mini',
          messages: [
            {
              role: 'user',
              content: `Write a third-person article bylined Frank Riemer. No first person. Title: ${topic.title}. Question: ${topic.aeo_question}. Cite ${research.map((item) => item.url).join(', ')}.`,
            },
          ],
        }),
      })
      const payload = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> }
      return payload.choices?.[0]?.message?.content || ''
    })

    const gate = await step.do('quality gate', async () => {
      const failures: string[] = []
      const words = draft.split(/\s+/).filter(Boolean).length
      if (words < 800) failures.push('word count')
      if (/\b(I|my|we|our)\b/.test(draft)) failures.push('first person')
      if (research.length < 2) failures.push('sources')
      return { pass: failures.length === 0, failures, words }
    })

    if (!gate.pass) {
      await step.do('hold for review', async () => {
        if (dryRun) return
        await supabase(this.env, 'topics?id=eq.' + topic.id, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'held' }),
        })
      })
      return { status: 'held', failures: gate.failures }
    }

    await step.do('store hero image', async () => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#0a0a0b"/></svg>`
      if (!dryRun) {
        await this.env.HERO_BUCKET.put(`blog/${topic.slug}-hero.svg`, svg, {
          httpMetadata: { contentType: 'image/svg+xml' },
        })
      }
    })

    if (dryRun || !autoPublish) {
      return { status: 'gated', dryRun, autoPublish, slug: topic.slug }
    }

    await step.do('commit mdx to github', async () => {
      const body = `---\ntitle: ${JSON.stringify(topic.title)}\nauthor: "Frank Riemer"\n---\n\n${draft}\n`
      const path = `content/blog/${topic.slug}.mdx`
      const url = `https://api.github.com/repos/${this.env.GITHUB_OWNER}/${this.env.GITHUB_REPO}/contents/${path}`
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          authorization: `Bearer ${this.env.GITHUB_TOKEN}`,
          'content-type': 'application/json',
          'user-agent': 'frankx-content-pipeline',
        },
        body: JSON.stringify({
          message: `content: publish ${topic.slug}`,
          content: btoa(unescape(encodeURIComponent(body))),
          branch: 'main',
        }),
      })
      if (!response.ok) throw new Error(`github ${response.status}`)
    })

    await step.do('record publish and ping indexnow', async () => {
      await supabase(this.env, 'topics?id=eq.' + topic.id, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'published' }),
      })
      await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          host: 'www.frankx.ai',
          key: this.env.INDEXNOW_KEY,
          urlList: [`${this.env.SITE_ORIGIN}/blog/${topic.slug}`],
        }),
      })
      await fetch(`${this.env.SITE_ORIGIN}/sitemap.xml`)
      await fetch(`${this.env.SITE_ORIGIN}/llms.txt`)
    })

    return { status: 'published', slug: topic.slug }
  }
}

export default {
  async scheduled(_event: ScheduledEvent, env: Env) {
    await env.CONTENT_PIPELINE.create({ params: {} })
  },
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url)
    if (url.pathname === '/run' && request.method === 'POST') {
      const instance = await env.CONTENT_PIPELINE.create({ params: {} })
      return Response.json({ id: instance.id })
    }
    return new Response('frankx content pipeline', { status: 200 })
  },
}
