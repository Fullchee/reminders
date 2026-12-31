import { remoteKeySet } from "#worker/access.ts";
import { handleRequest } from "#worker/app.ts";
import type { Env } from "#worker/env.ts";

export default {
  fetch: (request, env) => handleRequest(request, env, remoteKeySet),
} satisfies ExportedHandler<Env>;
