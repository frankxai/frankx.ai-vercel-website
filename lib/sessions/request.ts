/** Builds the one text field the intake pipeline stores and mails. Limit there: 4,000 characters. */
export function composeSessionRequest(input: {
  about: string
  question: string
  times: string
  zone: string
  context?: string
}): string {
  return [
    `Question\n${input.question}`,
    `Situation\n${input.about}`,
    `Days that suit\n${input.times} (${input.zone})`,
    ...(input.context ? [`Attached from a FrankX resource\n${input.context}`] : []),
  ].join('\n\n')
}
