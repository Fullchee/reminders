import type { z } from "zod";
import { apiErrorSchema } from "#core/api-error.ts";

const SERVER_FAILED = "Reminders has a problem. Reload the page to try again.";

export class ApiError extends Error {
  override name = "ApiError";
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function getJson<Schema extends z.ZodType>(path: `/api/${string}`, schema: Schema) {
  const response = await fetch(path).catch((cause: unknown) => {
    // An expired Access session also ends here; a reload opens its sign-in page.
    throw new Error("Couldn't reach Reminders. Check your connection, then reload the page.", { cause });
  });

  if (response.ok) return schema.parse(await response.json());

  // A crash in the Worker answers with Cloudflare's HTML page, not with JSON.
  const body = apiErrorSchema.safeParse(await response.json().catch(() => null));

  throw new ApiError(response.status, body.success ? body.data.error : SERVER_FAILED);
}
