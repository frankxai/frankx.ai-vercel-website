import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export function check(brief) {
  function fields(row, names) {
    const allowed = names.split(' ')
    if (!row || typeof row !== 'object' || Array.isArray(row) ||
        Object.keys(row).length !== allowed.length ||
        Object.keys(row).some(k => !allowed.includes(k))) {
      throw new Error('Expected only these fields: ' + names)
    }
  }
  function line(text) {
    if (typeof text !== 'string' || !text.trim() || text.length > 240 || /[\x00-\x1f]/.test(text))
      throw new Error('Use 1 to 240 characters on a single line')
  }
  fields(brief, 'job_id revision subject constraint shots')
  const {job_id, revision, subject, constraint, shots} = brief
  if (typeof job_id !== 'string' || !/^[a-z][a-z0-9-]{0,47}$/.test(job_id))
    throw new Error('Use a lowercase job ID of up to 48 characters')
  if (!Number.isSafeInteger(revision) || revision < 1 || revision > 999999)
    throw new Error('Revision must be an integer from 1 to 999999')
  line(subject)
  line(constraint)
  if (!Array.isArray(shots) || shots.length !== 3) throw new Error('Expected three shots')
  let seconds = 0
  for (const [i, shot] of shots.entries()) {
    fields(shot, 'id seconds action')
    if (shot.id !== 'ABC'[i]) throw new Error('Expected shot order A, B, C')
    if (!Number.isInteger(shot.seconds) || shot.seconds < 1) throw new Error('Use positive whole seconds')
    line(shot.action)
    seconds += shot.seconds
  }
  if (seconds !== 9) throw new Error('Expected 9 seconds, got ' + seconds)
  return job_id + '/r' + revision + ' | 3 shots | 9 seconds | pending review'
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(check(JSON.parse(readFileSync(process.argv[2] || 'brief.json', 'utf8').replace(/^\uFEFF/, ''))))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
