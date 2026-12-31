import type { Health } from "#core/health.ts";
import { refuseAccess } from "#worker/access.ts";
import type { Env } from "#worker/env.ts";
import { errorResponse } from "#worker/error-response.ts";
import { addLink, deleteLink, getKeywords, getLink, getRandomLink, searchLinks, updateLink } from "#worker/links.ts";
import type { Services } from "#worker/services.ts";

async function getHealth(env: Env) {
  await env.DB.prepare("SELECT 1").run();

  return Response.json({ database: "ok" } satisfies Health);
}

export async function handleRequest(request: Request, env: Env, services: Services) {
  const refusal = await refuseAccess(request, env, services.keySetFor);

  if (refusal) return refusal;

  const { pathname, searchParams } = new URL(request.url);
  const linkId = pathname.match(/^\/api\/links\/(\d+)$/)?.[1];
  const route = `${request.method} ${linkId ? "/api/links/:id" : pathname}`;

  switch (route) {
    case "GET /api/health":
      return getHealth(env);
    case "GET /api/keywords":
      return getKeywords(env);
    case "GET /api/links":
      return searchLinks(env, searchParams.get("q") ?? "");
    case "GET /api/links/random":
      return getRandomLink(env, Number(searchParams.get("except")));
    case "POST /api/links":
      return addLink(request, env, services);
    case "GET /api/links/:id":
      return getLink(env, Number(linkId));
    case "PUT /api/links/:id":
      return updateLink(request, env, services, Number(linkId));
    case "DELETE /api/links/:id":
      return deleteLink(env, Number(linkId));
    default:
      return errorResponse(404, "Not found.");
  }
}
