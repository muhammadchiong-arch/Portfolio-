import { z } from "zod";

/** Used by the form and by the server, so both follow the same rules. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100, "Use at most 100 characters."),
  email: z.string().trim().max(200, "Use at most 200 characters.").pipe(z.email("Enter a full email, like name@example.com.")),
  message: z.string().trim().min(10, "Write at least 10 characters, so I know what you need.").max(4000, "Use at most 4000 characters."),
  serviceId: z.string().trim().max(40).transform((id) => id || null).nullish(),
});

export type ContactState = { ok?: boolean; message?: string; errors?: Partial<Record<"name" | "email" | "message", string>> };
