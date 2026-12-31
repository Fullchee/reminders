import { createRemoteJWKSet, jwtVerify } from "jose";
import type { JWTVerifyGetKey } from "jose";
import type { Env } from "#worker/env.ts";
import { errorResponse } from "#worker/error-response.ts";

export type KeySetFor = (teamDomain: string) => JWTVerifyGetKey;

const remoteKeySets = new Map<string, JWTVerifyGetKey>();

/** jose caches the keys inside each set, so one set per team saves a fetch on every request. */
export const remoteKeySet: KeySetFor = (teamDomain) => {
  let keySet = remoteKeySets.get(teamDomain);

  if (!keySet) {
    keySet = createRemoteJWKSet(new URL(`https://${teamDomain}/cdn-cgi/access/certs`));
    remoteKeySets.set(teamDomain, keySet);
  }

  return keySet;
};

// Cloudflare routes a request to the Worker only by its real hostname, so a localhost URL means the dev server.
function isLocalDev(url: URL) {
  return url.hostname === "localhost" || url.hostname === "127.0.0.1";
}

async function signedInEmail(token: string, teamDomain: string, audience: string, keySetFor: KeySetFor) {
  try {
    const { payload } = await jwtVerify(token, keySetFor(teamDomain), {
      issuer: `https://${teamDomain}`,
      audience,
      requiredClaims: ["exp"],
    });

    return typeof payload["email"] === "string" ? payload["email"] : null;
  } catch {
    return null;
  }
}

/** Returns the response that refuses the request, or null when the request may continue. */
export async function refuseAccess(request: Request, env: Env, keySetFor: KeySetFor) {
  if (isLocalDev(new URL(request.url))) return null;

  const { ACCESS_TEAM_DOMAIN, ACCESS_AUD, OWNER_EMAIL } = env;

  if (!ACCESS_TEAM_DOMAIN || !ACCESS_AUD || !OWNER_EMAIL) {
    return errorResponse(401, "Sign-in is not set up yet.");
  }

  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  const email = token && (await signedInEmail(token, ACCESS_TEAM_DOMAIN, ACCESS_AUD, keySetFor));

  if (!email) return errorResponse(401, "Sign in to use Reminders.");

  if (email.toLowerCase() !== OWNER_EMAIL.toLowerCase()) {
    return errorResponse(403, "Only the owner can use Reminders.");
  }

  return null;
}
