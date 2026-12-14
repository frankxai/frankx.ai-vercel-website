export function quote(input: {
  fresh: number
  read?: number
  write30?: number
  write12?: number
  output: number
  fast?: boolean
}): number

export type Attempt = { request: Parameters<typeof quote>[0]; usable: boolean }
export function summarize(attempts: readonly Attempt[]): {
  accepted: number
  usd: number
  perAccepted: number | null
}
