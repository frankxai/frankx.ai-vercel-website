/** The pages for hiring Frank, shared by /llms.txt and /llms-full.txt. */
export function buildServicesLlmsSection(siteUrl: string) {
  return [
    `- [Work with me](${siteUrl}/work-with-me): AI Architecture Studio. Assessments, architecture sprints and ongoing advisory, with starting prices`,
    `- [Workshops](${siteUrl}/workshops): Delivered workshops and studio curricula on AI agents, MCP and coordinated work`,
    `- [Private AI strategy session](${siteUrl}/coaching): 45 minutes with Frank on one AI decision and a written recommendation within two working days, €300 including VAT`,
    `- [Pricing](${siteUrl}/pricing): Free resources, kits, Orchestrator Lab, private session and studio prices on one page`,
    `- [Contact](${siteUrl}/contact): Send Frank an enquiry about workshops, implementation sprints, partnerships or advisory`,
    `- [Connect](${siteUrl}/connect): Meet Frank Riemer, AI Architect, and choose how to get in touch`,
  ].join('\n')
}
