// FrankX editorial context for public corpus IDs. The prompt bodies, licenses,
// examples and evaluation records remain in frankxai/prompt-library.
export const featuredPrompts = [
  {
    id: 'improve_prompt',
    title: 'Improve Prompt',
    task: 'Turn a vague brief into a reusable prompt.',
    input: 'Summarize this product changelog for a team lead. Highlight customer impact and flag anything the team needs to verify.',
    review: 'Check that the rewrite keeps the original audience and purpose, then specifies a usable output and preserves uncertainty.',
  },
  {
    id: 'analyze_claims',
    title: 'Analyze Claims',
    task: 'Find the assertions in a draft that need evidence.',
    input: 'Our pilot cut onboarding time by 30%. The new flow feels clearer. We expect every team to adopt it next quarter.',
    review: 'Treat the 30% claim as unverified until you can inspect the baseline and pilot data. Separate the opinion and forecast.',
  },
] as const

export const promptLibraryFaqs = [
  {
    question: 'What is an AI prompt library?',
    answer: 'It is a collection of reusable instructions for AI models. Keep the prompt, version, example input, expected result, and source together so another person can reuse and check it.',
  },
  {
    question: 'How do I customize an AI prompt?',
    answer: 'Open a pattern and enter your text in the fields it exposes. The preview substitutes those values into the prompt. Copy it into the model you use.',
  },
  {
    question: 'Which model should I choose?',
    answer: 'Start with the base pattern. Browse by model family when you need a pattern written for that family. An individual pattern offers model versions when its source includes them.',
  },
  {
    question: 'How can I tell whether a prompt has been tested?',
    answer: 'Open its Evaluation tab for the recorded model evaluation. A worked example shows the intended result. A static review checks the prompt text and is listed separately.',
  },
  {
    question: 'Which prompts can I reuse commercially?',
    answer: 'Open the Provenance tab on the pattern you want to reuse and check its declared license and attribution. Terms apply at the pattern level.',
  },
] as const
