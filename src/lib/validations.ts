import { z } from "zod";

// A pragmatic phone check: digits, spaces, parens, dashes, optional leading +,
// at least 7 digits total. Good enough for a CRM form without being a full
// libphonenumber integration.
const phoneRegex = /^\+?[\d\s()-]{7,20}$/;

export const customerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .regex(phoneRegex, "Enter a valid phone number"),
  company: z.string().trim().max(80, "Company name is too long").optional().default(""),
  status: z.enum(["active", "inactive"]),
  lastContactDate: z.string().min(1, "Last contact date is required"),
  notes: z.string().max(2000, "Notes are too long (2000 char max)").optional().default(""),
});

export type CustomerFormValues = z.infer<typeof customerFormSchema>;

export const savedFilterNameSchema = z
  .string()
  .trim()
  .min(1, "Give this filter a name")
  .max(40, "Keep the name under 40 characters");
