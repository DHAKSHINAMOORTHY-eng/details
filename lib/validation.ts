import { z } from "zod";

// Reasonably permissive phone validation: allows +, digits, spaces, dashes, and
// parentheses, and requires at least 7 significant digits.
const phoneRegex = /^[+()\-.\s\d]{7,20}$/;

export const customerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(80, "Name is too long"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .regex(phoneRegex, "Enter a valid phone number")
    .refine((val) => val.replace(/\D/g, "").length >= 7, "Enter a valid phone number"),
  company: z.string().trim().max(80, "Company name is too long").optional().default(""),
  status: z.enum(["active", "inactive"]),
  lastContactDate: z.string().min(1, "Last contact date is required"),
  notes: z.string().max(2000, "Notes are too long").optional().default(""),
});

export type CustomerFormValues = z.infer<typeof customerFormSchema>;
