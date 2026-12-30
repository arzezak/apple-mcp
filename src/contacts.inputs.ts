import { z } from "zod";

const addressSchema = z.object({
  street: z.string().optional().describe("Street and number"),
  city: z.string().optional().describe("City or neighbourhood"),
  state: z.string().optional().describe("State or province"),
  postalCode: z.string().optional().describe("Postal code"),
  country: z.string().optional().describe("Country"),
});

export const createContactInput = z.object({
  firstName: z.string().min(1).describe("First name"),
  lastName: z.string().optional().describe("Last name"),
  phones: z
    .array(z.string())
    .optional()
    .describe('Phone numbers, e.g. ["+54 9 11 5555 0100"]'),
  emails: z.array(z.string()).optional().describe("Email addresses"),
  address: addressSchema.optional().describe("Postal address"),
});

export const searchContactsInput = z.object({
  query: z.string().min(1).describe("Name to search for"),
});

export type CreateContactInput = z.input<typeof createContactInput>;
export type SearchContactsInput = z.input<typeof searchContactsInput>;
