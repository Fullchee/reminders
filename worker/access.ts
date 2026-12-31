import { createRemoteJWKSet, errors, jwtVerify } from "jose";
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

const KEY_DOWNLOAD_ERRORS = new Set([errors.JOSEError.code, errors.JWKSTimeout.code, errors.JWKSInvalid.code]);

const isBadToken = (error: unknown) => error instanceof errors.JOSEError && !KEY_DOWNLOAD_ERRORS.has(error.code);

async function signedInEmail(token: string, teamDomain: string, audience: string, keySetFor: KeySetFor) {
  try {
    const { payload } = await jwtVerify(token, keySetFor(teamDomain), {
      issuer: `https://${teamDomain}`,
      audience,
      requiredClaims: ["exp"],
    });

    return typeof payload["email"] === "string" ? payload["email"] : null;
  } catch (error) {
    if (isBadToken(error)) return null;

    // Cloudflare logs an uncaught error and answers 500, which the site retries.
    throw error;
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
