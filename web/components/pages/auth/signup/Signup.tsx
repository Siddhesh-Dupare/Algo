"use client";

import Link from "next/link";

import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

import { signupSchema } from "@/lib/schema";

import AuthLayout from "../layout";
import { Button } from "@/components/ui/button";

export default function SignUp() {
  const form = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
    },
  });

  function onSubmit(data: z.infer<typeof signupSchema>) {
    console.log(data);
  }

  return (
    <AuthLayout
      formTitle="Sign Up"
      formName="Log In"
      formDescription="Already"
      navLink="/api/signin"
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

      <Button
        className="rounded-full py-6 w-full"
        type="submit"
        form="signup-form"
      >
        Log In
      </Button>

      <Link className="underline" href="/forgot-password">
        Forgot Password?
      </Link>
    </AuthLayout>
  );
}
