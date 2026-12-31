import type { ApiErrorBody } from "#core/api-error.ts";

export function errorResponse(status: number, error: string) {
  return Response.json({ error } satisfies ApiErrorBody, { status });
}
