/**
 * Enterprise experience, one claim per source.
 *
 * A claim appears only when a stranger can open its source. `standing` says whose word it is, so
 * Frank's own post is never presented as somebody else's confirmation. Checked by opening each
 * source on the date recorded. Claims without a public source are left out; the list and the
 * reasons are in docs/design/resource-studio-incubation/evidence.md.
 */

export type Claim = {
  id: string
  period: string
  statement: string
  detail: string
  standing: 'own-account' | 'third-party' | 'inspectable'
  source: { label: string; url: string; published: string; checkedOn: string }
  limit: string
}

export const STANDING_LABEL: Record<Claim['standing'], string> = {
  'own-account': 'My own public account',
  'third-party': 'Published by the university',
  inspectable: 'Open it and judge for yourself',
}

const ORACLE_POST = {
  label: 'LinkedIn post on leaving Oracle',
  url: 'https://www.linkedin.com/posts/frank-x-riemer_after-almost-5-years-today-im-saying-goodbye-activity-7466943560559427584-nEGk',
  published: '31 May 2026',
  checkedOn: '2026-12-29',
}

export const CLAIMS: readonly Claim[] = [
  {
    id: 'ai-coe',
    period: 'End of 2024 to May 2026',
    statement: 'AI Architect in the EMEA AI Center of Excellence at Oracle®',
    detail: 'Worked with colleagues, partners and clients in a team covering Europe, the Middle East and Africa.',
    standing: 'own-account',
    source: ORACLE_POST,
    limit: 'A former job. Oracle does not sponsor or endorse FrankX. Customer names and results are confidential, so none are listed.',
  },
  {
    id: 'oracle-tenure',
    period: '2021 to 2026',
    statement: 'Almost five years at Oracle, starting straight after my studies',
    detail: 'Joined through the GenO programme. Led workshops and spoke at events along the way.',
    standing: 'own-account',
    source: ORACLE_POST,
    limit: 'The AI Architect title covers the last stretch only.',
  },
  {
    id: 'uva-fellow',
    period: 'Current',
    statement: 'Impact Fellow at REC Impact, University of Amsterdam',
    detail: 'Listed and interviewed on the university’s site as a fellow who works with its students and researchers.',
    standing: 'third-party',
    source: {
      label: 'Fellow profile on the university’s site (Dutch)',
      url: 'https://recimpact.uva.nl/voor-partners/word-onderdeel-van-onze-community/word-impact-fellow/frank-riemer',
      published: '24 December 2026',
      checkedOn: '2026-12-29',
    },
    limit: 'A personal fellowship. The university does not run or endorse FrankX Advisory.',
  },
  {
    id: 'open-work',
    period: 'Current',
    statement: 'Working code in public',
    detail: 'The rules behind both tools here are plain code you can read, test and copy ideas from.',
    standing: 'inspectable',
    source: {
      label: 'frankxai on GitHub',
      url: 'https://github.com/frankxai',
      published: 'Updated continuously',
      checkedOn: '2026-12-29',
    },
    limit: 'Public code shows how I work. It says nothing about any former employer’s systems.',
  },
]

/** Wording Oracle asks for on pages that name its marks. https://www.oracle.com/legal/trademarks/ */
export const TRADEMARK_CREDIT =
  'Oracle, Java, MySQL and NetSuite are registered trademarks of Oracle and/or its affiliates. Other names may be trademarks of their respective owners.'

export const INDEPENDENCE =
  'FrankX is independent. It is not affiliated with, endorsed by or sponsored by Oracle or the University of Amsterdam.'
