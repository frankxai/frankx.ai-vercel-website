import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import workshop from '@/data/friday-test/workshop.json'
import { createJoeiZip } from '@/lib/friends/joei-zip'

export const runtime = 'nodejs'
export const dynamic = 'force-static'

export async function GET() {
  const root = join(process.cwd(), 'public')
  const [page, cover] = await Promise.all([
    readFile(join(root, 'downloads/friday-test/index.html'), 'utf8'),
    readFile(join(root, 'images/editorial/friday-test/by-friday.webp')),
  ])
  const offline = page.replace('src="/images/editorial/friday-test/by-friday.webp"', 'src="./by-friday.webp"')
  if (offline === page) throw new Error('The Friday test needs a local cover in the download.')
  const entries = Object.entries(workshop).map(([name, text]) => ({ name, bytes: Buffer.from(text, 'utf8') }))
  entries.push({ name: 'index.html', bytes: Buffer.from(offline) }, { name: 'by-friday.webp', bytes: cover })
  return new Response(new Uint8Array(createJoeiZip(entries)), {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="friday-test.zip"',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
