import { handleRequest } from "#worker/app.ts";
import type { Env } from "#worker/env.ts";
import { liveServices } from "#worker/services.ts";

export default {
  fetch: (request, env) => handleRequest(request, env, liveServices),
} satisfies ExportedHandler<Env>;
