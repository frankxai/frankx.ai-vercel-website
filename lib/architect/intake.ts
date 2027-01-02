/**
 * How another page hands its answers to the AI Architect. They travel in
 * sessionStorage because a URL would put a visitor's own words into server logs
 * and analytics. The Architect fills its first box with them and waits for the visitor to send,
 * unless they already pressed the button that starts the plan on the page they came from.
 */
export const INTAKE_KEY = 'architect-intake'

export type ArchitectIntake = {
  /** What do you run? */
  run?: string
  /** What eats your week? */
  week?: string
  /** How do you want to work with Frank? */
  work?: string
  /** One job, in the visitor's own words. It goes into the box without a label. */
  job?: string
  /** The visitor already pressed "Make my plan". */
  start?: boolean
}

/** Returns false when the browser refuses storage, so the caller can keep the visitor's words on screen. */
export function saveIntake(intake: ArchitectIntake): boolean {
  try {
    window.sessionStorage.setItem(INTAKE_KEY, JSON.stringify(intake))
    return true
  } catch {
    return false
  }
}

export function intakeText(raw: string | null): string {
  if (!raw) return ''
  try {
    const { run, week, work, job } = JSON.parse(raw) as ArchitectIntake
    if (typeof job === 'string' && job.trim()) return job.trim().slice(0, 1500)
    return [['What I run', run], ['What eats my week', week], ['How I want to work', work]]
      .filter((pair): pair is [string, string] => typeof pair[1] === 'string' && pair[1].trim() !== '')
      .map(([label, value]) => `${label}: ${value.trim()}`)
      .join('\n')
      .slice(0, 1500)
  } catch {
    return ''
  }
}

/** True only when the visitor asked for the plan to start and there is something to start from. */
export function intakeStarts(raw: string | null): boolean {
  try {
    const { job, start } = JSON.parse(raw ?? 'null') as ArchitectIntake
    return start === true && typeof job === 'string' && job.trim() !== ''
  } catch {
    return false
  }
}
