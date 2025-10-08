// lib/zod/profile.ts
import { z } from "zod";

export const ProfileUpdateSchema = z.object({
  display_name: z.string().min(1, "Please enter a name."),
  avatar_url: z.string().url("Provide a valid URL."),
});
