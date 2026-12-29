/** Runs the built site in the real Workers runtime, with a local stand-in for Access signing keys. */
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { resolve } from 'node:path'
import { exportJWK, generateKeyPair, SignJWT } from 'jose'

import { HERE } from '../scripts/shared.mjs'

export const AUDIENCE = 'local-test-audience'

const freePort = () =>
  new Promise((done) => {
    const s = createServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => done(port))
    })
  })

export async function startSite({ phase = 'private', configured = true } = {}) {
  const good = await generateKeyPair('RS256')
  const forged = await generateKeyPair('RS256')
  const jwk = { ...(await exportJWK(good.publicKey)), kid: 'test', alg: 'RS256', use: 'sig' }
  const certs = createServer((_, res) => res.setHeader('content-type', 'application/json').end(JSON.stringify({ keys: [jwk] })))
  await new Promise((r) => certs.listen(0, '127.0.0.1', r))
  const issuer = `http://127.0.0.1:${certs.address().port}`
  const port = await freePort()
  const vars = [`PHASE:${phase}`, ...(configured ? [`TEAM_DOMAIN:${issuer}`, `POLICY_AUD:${AUDIENCE}`] : [])].flatMap((v) => ['--var', v])
  const child = spawn(resolve(HERE, 'node_modules/.bin/wrangler'), ['dev', '--port', String(port), '--ip', '127.0.0.1', '--inspector-port', String(await freePort()), '--show-interactive-dev-session=false', ...vars], {
    cwd: HERE,
    detached: true,
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true', CI: '1' },
  })
  let log = ''
  child.stdout.on('data', (d) => (log += d))
  child.stderr.on('data', (d) => (log += d))
  const base = `http://127.0.0.1:${port}`
  const deadline = Date.now() + 40_000
  for (;;) {
    if (await fetch(base, { redirect: 'manual' }).then(() => true, () => false)) break
    if (Date.now() > deadline || child.exitCode !== null) throw new Error(`The Worker did not start:\n${log}`)
    await new Promise((r) => setTimeout(r, 200))
  }
  const sign = ({ key = good.privateKey, audience = AUDIENCE, iss = issuer, expires = '5m' } = {}) => {
    const jwt = new SignJWT({ email: 'tester@example.com' }).setProtectedHeader({ alg: 'RS256', kid: 'test' }).setIssuedAt().setIssuer(iss).setAudience(audience)
    return (expires ? jwt.setExpirationTime(expires) : jwt).sign(key)
  }
  return {
    base,
    sign,
    forgedKey: forged.privateKey,
    get: async (path, init = {}) => fetch(base + path, { redirect: 'manual', ...init, headers: { 'cf-access-jwt-assertion': await sign(), ...init.headers } }),
    stop: () => {
      certs.close()
      certs.closeAllConnections()
      try {
        process.kill(-child.pid, 'SIGTERM')
      } catch {
        /* already gone */
      }
    },
  }
}
