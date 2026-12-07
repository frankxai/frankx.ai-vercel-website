const variablePattern = /{{\s*([A-Za-z][A-Za-z0-9_-]*)\s*}}/g

export function getPromptVariables(template: string): string[] {
  return [...new Set(Array.from(template.matchAll(variablePattern), (match) => match[1]))]
}

export function renderPrompt(template: string, values: Record<string, string>): string {
  return template.replaceAll(variablePattern, (placeholder, key: string) => {
    return Object.hasOwn(values, key) && values[key].trim() ? values[key] : placeholder
  })
}
