"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

import { signupSchema } from "@/lib/schema";

import AuthLayout from "../layout";
import { Button } from "@/components/ui/button";

export default function SignUp() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const form = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: z.infer<typeof signupSchema>) {
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });

      const credentials = await response.json();

      if (!response.ok) {
        throw new Error(credentials.message || "Signup failed");
      }

      router.push(`/otp?email=${encodeURIComponent(data.email)}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while creating your account.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      formTitle="Sign Up"
      formName="Log In"
      formDescription="Already"
      navLink="/signin"
    >
      <form id="signup-form" onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name="fullName"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <Input
                  className="py-6 rounded-md"
                  {...field}
                  id="signup-form-fullName"
                  aria-invalid={fieldState.invalid}
                  placeholder="Full Name"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <Input
                  className="py-6 rounded-md"
                  {...field}
                  id="signup-form-email"
                  aria-invalid={fieldState.invalid}
                  placeholder="Email"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <Input
                  className="py-6 rounded-md"
                  {...field}
                  id="signup-form-password"
                  aria-invalid={fieldState.invalid}
                  placeholder="Password"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </FieldGroup>
      </form>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <Button
        className="rounded-full py-6 w-full"
        type="submit"
        form="signup-form"
        disabled={loading}
      >
        {loading ? "Creating account..." : "Create account"}
      </Button>
    </AuthLayout>
  );
}
