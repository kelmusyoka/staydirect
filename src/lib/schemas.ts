import { z } from "zod";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Booking Details form (Screen 4). confirmEmail must match email. */
export const guestSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().regex(EMAIL, "Enter a valid email"),
    confirmEmail: z.string().min(1, "Confirm your email"),
    nationality: z.string().min(1, "Select your nationality"),
    phone: z.string().min(6, "Enter a valid phone number"),
    residencyProof: z.string().min(1, "Proof of residency is required"),
    gender: z.string().min(1, "Select a gender"),
    arrivalTime: z.string().min(1, "Arrival time is required"),
    special: z.string().optional(),
    purpose: z.enum(["Leisure", "Business"], { message: "Select a purpose" }),
    terms: z.literal(true, { message: "You must accept the terms to continue" }),
  })
  .refine((d) => d.email === d.confirmEmail, {
    message: "Emails must match",
    path: ["confirmEmail"],
  });

export type GuestFormValues = z.infer<typeof guestSchema>;

/** Optional "booking for someone else" block. */
export const bookedForSchema = z.object({
  name: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
});

/** Modify-Booking lookup (Screen 5.6). */
export const modifyLookupSchema = z.object({
  reference: z.string().min(1, "Enter your booking reference"),
  email: z.string().regex(EMAIL, "Enter a valid email"),
});

export type ModifyLookupValues = z.infer<typeof modifyLookupSchema>;
