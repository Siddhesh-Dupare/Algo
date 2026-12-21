"use client";

import Link from "next/link";

import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

import { signinSchema } from "@/lib/schema";

import AuthLayout from "../layout";
import { Button } from "@/components/ui/button";

export default function SignIn() {
  const form = useForm<z.infer<typeof signinSchema>>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit(data: z.infer<typeof signinSchema>) {
    console.log(data);
  }

  return (
    <AuthLayout
      formTitle="Sign In"
      formName="Create Account"
      formDescription="Don't"
      navLink="/api/signup"
    >
      <form id="signin-form" onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <Input
                  className="py-6 rounded-md"
                  {...field}
                  id="signin-form-email"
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
                  id="signin-form-password"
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
        form="signin-form"
      >
        Create Account
      </Button>

      <Link className="underline" href="/forgot-password">
        Forgot Password?
      </Link>
    </AuthLayout>
  );
}
