import path from "node:path";
import { SignJWT, createLocalJWKSet, errors, exportJWK, generateKeyPair } from "jose";
import type { JWTVerifyGetKey } from "jose";
import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";
import { getPlatformProxy } from "wrangler";
import { handleRequest } from "#worker/app.ts";
import type { Env } from "#worker/env.ts";
import { liveServices } from "#worker/services.ts";

const TEAM = "test-team.cloudflareaccess.com";
const AUD = "test-audience";
const OWNER = "owner@example.com";
const LIVE = "https://reminders.test/api/health";

type Claims = { email?: string; audience?: string; issuer?: string; expires?: string };

async function setUp() {
  const platform = await getPlatformProxy<Env>({
    configPath: path.join(import.meta.dirname, "../wrangler.jsonc"),
    persist: false,
  });
  const configured: Env = { DB: platform.env.DB, ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD, OWNER_EMAIL: OWNER };
  const team = await generateKeyPair("RS256");
  const stranger = await generateKeyPair("RS256");
  const keySet = createLocalJWKSet({ keys: [{ ...(await exportJWK(team.publicKey)), alg: "RS256", kid: "test" }] });

  const sign = (
    { email = OWNER, audience = AUD, issuer = `https://${TEAM}`, expires = "5m" }: Claims = {},
    key = team.privateKey,
  ) =>
    new SignJWT({ email })
      .setProtectedHeader({ alg: "RS256", kid: "test" })
      .setIssuer(issuer)
      .setAudience(audience)
      .setExpirationTime(expires)
      .sign(key);

  const get = (url: string, token?: string, env: Partial<Env> = {}, keys: JWTVerifyGetKey = keySet) =>
    handleRequest(
      new Request(url, token === undefined ? {} : { headers: { "Cf-Access-Jwt-Assertion": token } }),
      { ...configured, ...env },
      { ...liveServices, keySetFor: () => keys },
    );

  return { platform, sign, get, strangerKey: stranger.privateKey };
}

let ctx: Awaited<ReturnType<typeof setUp>>;

beforeAll(async () => {
  ctx = await setUp();
}, 30_000);

afterAll(async () => {
  await ctx.platform.dispose();
});

describe("GET /api/health", () => {
  it("tells the owner that the database answers", async () => {
    const response = await ctx.get(LIVE, await ctx.sign());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toStrictEqual({ database: "ok" });
  });

  it.each(["http://localhost:5173/api/health", "http://127.0.0.1:5173/api/health"])(
    "needs no token on %s, even while Access is not configured",
    async (url) => {
      const response = await ctx.get(url, undefined, { ACCESS_TEAM_DOMAIN: "", ACCESS_AUD: "", OWNER_EMAIL: "" });

      expect(response.status).toBe(200);
    },
  );
});

describe("Cloudflare Access check", () => {
  it("rejects a request without a token", async () => {
    expect((await ctx.get(LIVE)).status).toBe(401);
  });

  it.each([
    ["another app", { audience: "another-app" }],
    ["another team", { issuer: "https://other.cloudflareaccess.com" }],
    ["an ended session", { expires: "-5m" }],
  ])("rejects a token for %s", async (_name, claims) => {
    expect((await ctx.get(LIVE, await ctx.sign(claims))).status).toBe(401);
  });

  it("rejects a token that the team did not sign", async () => {
    expect((await ctx.get(LIVE, await ctx.sign({}, ctx.strangerKey))).status).toBe(401);
  });

  it("rejects a token that is not a JWT", async () => {
    expect((await ctx.get(LIVE, "not-a-token")).status).toBe(401);
  });

  it.each([
    ["the network fails", new TypeError("fetch failed")],
    ["Access answers with an error page", new errors.JOSEError("Expected 200 OK")],
    ["Access is too slow", new errors.JWKSTimeout()],
  ])("fails instead of blaming the token when %s during the key download", async (_name, failure) => {
    const token = await ctx.sign();

    await expect(ctx.get(LIVE, token, {}, () => Promise.reject(failure))).rejects.toBe(failure);
  });

  it("forbids a signed-in person who is not the owner", async () => {
    expect((await ctx.get(LIVE, await ctx.sign({ email: "guest@example.com" }))).status).toBe(403);
  });

  it("matches the owner email without regard to case", async () => {
    expect((await ctx.get(LIVE, await ctx.sign({ email: "Owner@Example.com" }))).status).toBe(200);
  });

  it.each(["ACCESS_TEAM_DOMAIN", "ACCESS_AUD", "OWNER_EMAIL"] as const)(
    "rejects every request while %s is empty",
    async (name) => {
      expect((await ctx.get(LIVE, await ctx.sign(), { [name]: "" })).status).toBe(401);
    },
  );

  it("checks the token before it reveals that a path does not exist", async () => {
    const unknown = "https://reminders.test/api/unknown";

    expect((await ctx.get(unknown)).status).toBe(401);
    expect((await ctx.get(unknown, await ctx.sign())).status).toBe(404);
  });
});
