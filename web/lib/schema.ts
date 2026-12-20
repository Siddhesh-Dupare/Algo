import z from "zod";

export const signupSchema = z.object({
  fullName: z.string().min(1, "full name is required"),
  email: z.string().pipe(z.email()),
  password: z.string().min(1, "Password is required"),
});

export const signinSchema = z.object({
  email: z.string().pipe(z.email()),
  password: z.string().min(1, "Password is required"),
});
