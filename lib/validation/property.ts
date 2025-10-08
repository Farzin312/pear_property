import { z } from "zod";

export const propertySlugParamSchema = z.object({
  slug: z.string().min(1),
});
