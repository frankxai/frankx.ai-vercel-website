import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose'

/**
 * Confirms that Cloudflare Access let this request through.
 *
 * Access already blocks strangers before the Worker runs. This check means a removed or misedited
 * Access application closes the site instead of opening it. `ctx.access` cannot be used here:
 * Cloudflare does not pass it to Workers that have static assets.
 * https://developers.cloudflare.com/workers/configuration/cloudflare-access/#ctxaccess-limitations
 */
export type AccessConfig = { TEAM_DOMAIN?: string; POLICY_AUD?: string }

const keySets = new Map<string, JWTVerifyGetKey>()

export async function passedAccess(request: Request, config: AccessConfig): Promise<boolean> {
  const { TEAM_DOMAIN: issuer, POLICY_AUD: audience } = config
  const token = request.headers.get('cf-access-jwt-assertion')
  if (!issuer || !audience || !token) return false
  try {
    let keys = keySets.get(issuer)
    if (!keys) {
      keys = createRemoteJWKSet(new URL('/cdn-cgi/access/certs', issuer))
      keySets.set(issuer, keys)
    }
    await jwtVerify(token, keys, { issuer, audience, algorithms: ['RS256'], requiredClaims: ['exp'] })
    return true
  } catch {
    return false
  }
}
