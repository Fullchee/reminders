import { z } from "zod";

export const healthSchema = z.object({ database: z.literal("ok") });

export type Health = z.infer<typeof healthSchema>;
