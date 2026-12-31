import type { Health } from "#core/health.ts";
import { refuseAccess } from "#worker/access.ts";
import type { KeySetFor } from "#worker/access.ts";
import type { Env } from "#worker/env.ts";
import { errorResponse } from "#worker/error-response.ts";

async function getHealth(env: Env) {
  await env.DB.prepare("SELECT 1").run();

  return Response.json({ database: "ok" } satisfies Health);
}

export async function handleRequest(request: Request, env: Env, keySetFor: KeySetFor) {
  const refusal = await refuseAccess(request, env, keySetFor);

  if (refusal) return refusal;

  const { pathname } = new URL(request.url);

  if (request.method === "GET" && pathname === "/api/health") return getHealth(env);

  return errorResponse(404, "Not found.");
}
