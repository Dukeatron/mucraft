import "server-only";
import { z } from "zod";
import { COUNTRY_CODES } from "@/lib/schema";

/** Request-shape schemas for the API (server-only so zod stays out of the client bundle). */
export const registrationSchema = z
  .object({
    name: z.string().max(200),
    countryCode: z.enum(COUNTRY_CODES),
    phone: z.string().max(40),
    email: z.string().max(320),
    mcUsername: z.string().max(40).optional().default(""),
    acceptTerms: z.literal(true, { error: "Tick the box to agree to the Terms & Conditions." }),
    turnstileToken: z.string().max(4096).optional().default(""),
    website: z.string().max(200).optional().default(""),
  })
  .strict();

export type RegistrationInput = z.input<typeof registrationSchema>;

export const findSchema = z.object({ email: z.string().max(320), phone: z.string().max(40), countryCode: z.enum(COUNTRY_CODES) }).strict();
