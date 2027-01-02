import data from '../data/vibe-coding-stack.json' with { type: 'json' }

// Every price on the hub, the calculator, the flagship post and the tool guides' fact boxes comes from this one file.
export const vibeStack = data

/** "2 January 2027", for every place that shows when prices were read. */
export function readableDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

export type VibeTool = (typeof data.tools)[number]
export type VibeRung = (typeof data.rungs)[number]
export type LineItem = 'builder' | 'agent' | 'second' | 'database' | 'hosting' | 'monitoring'
export type StackChoice = Record<LineItem, string>

export const LINE_ITEMS: LineItem[] = ['builder', 'agent', 'second', 'database', 'hosting', 'monitoring']

export function getVibeTool(id: string): VibeTool {
  const tool = data.tools.find((t) => t.id === id)
  if (!tool) throw new Error(`Unknown vibe stack tool: ${id}`)
  return tool
}

export function optionPrice(item: LineItem, id: string): number {
  const option = data.calculator[item].find((o) => o.id === id)
  if (!option) throw new Error(`Unknown ${item} option: ${id}`)
  return option.usd
}

/** Fixed monthly subscriptions for one choice of stack. */
export function monthlyTools(choice: StackChoice): number {
  return LINE_ITEMS.reduce((sum, item) => sum + optionPrice(item, choice[item]), 0)
}

/** US domestic card pricing. Billing is the extra charge for subscriptions. */
export function stripeFees(salesUsd: number, payments: number, subscriptions: boolean): number {
  if (salesUsd <= 0 || payments <= 0) return 0
  const { percent, fixedUsd, billingPercent } = data.calculator.stripe
  const rate = percent + (subscriptions ? billingPercent : 0)
  return (salesUsd * rate) / 100 + payments * fixedUsd
}

export function costPerChange(total: number, changes: number): number | null {
  return changes > 0 ? total / changes : null
}

/** Our arithmetic on the published totals: pull requests x cost per pull request / problems found. */
export function costPerProblem(row: (typeof data.reviewTest.rows)[number]): number {
  return (data.reviewTest.pullRequests * row.usdPerPr) / row.found
}
