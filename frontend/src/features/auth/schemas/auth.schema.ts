import { z } from "zod";

export const authSchema = z.object({
  name: z.string().trim(),
  email: z.email("Enter a valid email"),
  password: z
    .string()
    .min(1, "Password is required")
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      "Maximum 72 bytes",
    ),
});

export const registerSchema = authSchema.extend({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(50, "Name must not exceed 50 characters")
    .regex(
      /^[a-zA-Z]+(?: [a-zA-Z]+)?$/,
      "Name must contain only letters and a maximum of one space",
    ),

  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      "Maximum 72 bytes",
    ),
});