// Published guidance, read 30 November 2026. No reviewing or endorsing body is implied.
export const standards = [
  {
    source: 'Russell Group principles on generative AI in education',
    who: '24 UK universities, among them Oxford, Cambridge and Imperial',
    href: 'https://www.russellgroup.ac.uk/sites/default/files/2025-01/Russell%20Group%20principles%20on%20generative%20AI%20in%20education.pdf',
    asks: 'Help students and staff become AI-literate, and adapt teaching and assessment to the tools.',
    room: 'Every student explains one failure of the tool in their own words. You get a rubric that marks the judgment as well as the output.',
  },
  {
    source: 'Harvard University IT, guidelines for generative AI tools',
    who: 'Harvard University',
    href: 'https://www.huit.harvard.edu/ai/guidelines',
    asks: 'Keep confidential data out of the tools, and stay responsible for what you publish with them.',
    room: 'We work on public or synthetic material. No student records, no client data, no credentials.',
  },
  {
    source: 'Guidance for generative AI in education and research',
    who: 'UNESCO',
    href: 'https://unesdoc.unesco.org/ark:/48223/pf0000386693',
    asks: 'Keep people in charge of the decisions that matter.',
    room: 'A named person signs every piece of work. The class decides where the assistant has to stop and ask.',
  },
  {
    source: 'EU AI Act, Article 4 on AI literacy',
    who: 'European Union',
    href: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj',
    asks: 'Organisations that use AI systems take measures so their staff understand them well enough.',
    room: 'Staff sessions end with a written record of what each person practised, ready for your files.',
  },
] as const
