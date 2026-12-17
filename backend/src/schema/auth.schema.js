import z from "zod";

export const signupSchema = z.object({
  fullName: z.string().min(3, "Minimum 3 characters are required"),
  email: z.string().pipe(z.email()),
  password: z
    .string()
    .min(8, "Password must be at least 8 charactesrs")
    .max(16, "Password must be under 16 characters")
    .regex(/[A-Z]/, "Password must include an uppercase letter")
    .regex(/[a-z]/, "Password must include a lowercase letter")
    .regex(/[0-9]/, "Password must include a number")
    .regex(/[^A-Za-z0-9]/, "Password must include a special character"),
});

export const signinSchema = z.object({
  email: z.string().pipe(z.email()),
  password: z
    .string()
    .min(8, "Password must be at least 8 charactesrs")
    .max(16, "Password must be under 16 characters")
    .regex(/[A-Z]/, "Password must include an uppercase letter")
    .regex(/[a-z]/, "Password must include a lowercase letter")
    .regex(/[0-9]/, "Password must include a number")
    .regex(/[^A-Za-z0-9]/, "Password must include a special character"),
});
