import { z } from "zod";

/** The body of every answer from the API that is not a success. */
export const apiErrorSchema = z.object({ error: z.string() });

export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
