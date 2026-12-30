/** Builds the one text field the intake pipeline stores and mails. Limit there: 4,000 characters. */
export function composeSessionRequest(input: {
  question: string
  /** Which of the ways to work together the visitor chose, when they chose one. */
  wants?: string
  about?: string
  times?: string
  zone?: string
  context?: string
}): string {
  return [
    ...(input.wants ? [`Asked for\n${input.wants}`] : []),
    `Question\n${input.question}`,
    ...(input.about ? [`Situation\n${input.about}`] : []),
    ...(input.times ? [`Days that suit\n${input.times}`] : []),
    ...(input.zone ? [`Time zone\n${input.zone}`] : []),
    ...(input.context ? [`Attached from a FrankX resource\n${input.context}`] : []),
  ].join('\n\n')
}
