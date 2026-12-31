import type { z } from "zod";
import { apiErrorSchema } from "#core/api-error.ts";

export class ApiError extends Error {
  override name = "ApiError";
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function getJson<Schema extends z.ZodType>(path: `/api/${string}`, schema: Schema) {
  const response = await fetch(path);

  if (response.ok) return schema.parse(await response.json());

  // A crash in the Worker answers with Cloudflare's HTML page, not with JSON.
  const body = apiErrorSchema.safeParse(await response.json().catch(() => null));

  throw new ApiError(response.status, body.success ? body.data.error : `The server failed (${response.status}).`);
}
