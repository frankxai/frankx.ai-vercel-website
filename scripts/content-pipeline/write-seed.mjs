import fs from 'node:fs'
import path from 'node:path'
import { CLUSTERS, buildCalendar } from './calendar.mjs'

const calendar = buildCalendar()
const lines = [
  '-- Seed the 30-day topic queue. Safe to re-run: conflicts do nothing.',
  '',
]

for (const cluster of CLUSTERS) {
  lines.push(
    `insert into clusters (slug, name) values ('${cluster.slug}', '${cluster.name.replace(/'/g, "''")}') on conflict (slug) do nothing;`,
  )
}

for (const topic of calendar) {
  const title = topic.title.replace(/'/g, "''")
  const query = topic.targetQuery.replace(/'/g, "''")
  const question = topic.aeoQuestion.replace(/'/g, "''")
  lines.push(
    `insert into keywords (cluster_id, phrase, intent) select id, '${query}', '${topic.intent}' from clusters where slug = '${topic.cluster}' and not exists (select 1 from keywords k join clusters c on c.id = k.cluster_id where c.slug = '${topic.cluster}' and k.phrase = '${query}');`,
  )
  lines.push(
    `insert into topics (cluster_id, planned_date, title, slug, target_query, intent, format, aeo_question, status) select id, '${topic.plannedDate}', '${title}', '${topic.slug}', '${query}', '${topic.intent}', 'article', '${question}', 'queued' from clusters where slug = '${topic.cluster}' on conflict (slug) do nothing;`,
  )
}

const out = path.join(process.cwd(), 'supabase/seed/content_pipeline_30_day.sql')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, `${lines.join('\n')}\n`)
console.log(`wrote ${out} (${calendar.length} topics)`)
