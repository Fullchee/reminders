import type { z } from "zod";
import { apiErrorSchema } from "#core/api-error.ts";

type ApiPath = `/api/${string}`;

const READ_FAILURES = {
  // An expired Access session also ends here; a reload opens its sign-in page.
  unreachable: "Couldn't reach Reminders. Check your connection, then reload the page.",
  serverFailed: "Reminders has a problem. Reload the page to try again.",
};

// A reload would lose the text that the owner typed.
const WRITE_FAILURES = {
  unreachable:
    "Couldn't reach Reminders. Check your connection, then try again. If it still fails, open Reminders in a new tab to sign in.",
  serverFailed: "Reminders has a problem. Try again in a moment.",
};

export class ApiError extends Error {
  override name = "ApiError";
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function successfulResponse(request: Promise<Response>, failures: typeof READ_FAILURES) {
  const response = await request.catch((cause: unknown) => {
    throw new Error(failures.unreachable, { cause });
  });

  if (response.ok) return response;

  // A crash in the Worker answers with Cloudflare's HTML page, not with JSON.
  const body = apiErrorSchema.safeParse(await response.json().catch(() => null));

  throw new ApiError(response.status, body.success ? body.data.error : failures.serverFailed);
}

export async function getJson<Schema extends z.ZodType>(path: ApiPath, schema: Schema) {
  const response = await successfulResponse(fetch(path), READ_FAILURES);

  return schema.parse(await response.json());
}

export const sendJson = (method: "POST" | "PUT", path: ApiPath, body: unknown) =>
  successfulResponse(
    fetch(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    WRITE_FAILURES,
  );

export const sendDelete = (path: ApiPath) => successfulResponse(fetch(path, { method: "DELETE" }), WRITE_FAILURES);
