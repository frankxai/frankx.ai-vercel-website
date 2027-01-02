/** The pages for hiring Frank, shared by /llms.txt and /llms-full.txt. */
export function buildServicesLlmsSection(siteUrl: string) {
  return [
    `- [Work with me](${siteUrl}/work-with-me): AI Architecture Studio. Assessments, architecture sprints and ongoing advisory, with starting prices`,
    `- [Workshops](${siteUrl}/workshops): Delivered workshops and studio curricula on AI agents, MCP and coordinated work`,
    `- [Coaching](${siteUrl}/coaching): Private 1:1 coaching for AI architects and creators`,
    `- [Pricing](${siteUrl}/pricing): Free resources, kits, cohort and studio prices on one page`,
    `- [Contact](${siteUrl}/contact): Send Frank an enquiry about workshops, implementation sprints, partnerships or advisory`,
    `- [Connect](${siteUrl}/connect): Meet Frank Riemer, AI Architect, and choose how to get in touch`,
  ].join('\n')
}
