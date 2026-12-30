import { loadFunnel } from './config.js'
import { openOffers, recommend } from './recommend.js'

try {
  const funnel = loadFunnel(process.argv[2])
  console.log(`${funnel.business.name}: ${openOffers(funnel).length} open offers\n`)
  for (const path of funnel.paths) {
    for (const answer of path.answers) {
      const proposal = recommend(funnel, answer.id)!
      console.log(`${path.label} > ${answer.label}\n  ${proposal.offer.name}, ${proposal.offer.price}`)
    }
  }
} catch (error) {
  console.error((error as Error).message)
  process.exitCode = 1
}
