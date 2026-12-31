"use client";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function OtpPage({ email }: { email?: string }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="pointer-events-none absolute -left-32 top-12 size-80 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 size-80 rounded-full bg-accent/15 blur-3xl" />

      <Card className="relative w-full max-w-md gap-0 border-foreground/10 bg-secondary/35 shadow-2xl shadow-black/10">
        <CardHeader className="items-center px-6 pb-5 pt-8 text-center sm:px-8 sm:pt-10">
          <CardTitle className="text-2xl font-semibold tracking-tight text-foreground">
            Verify your email
          </CardTitle>
          <CardDescription className="text-sm leading-6 text-foreground/65">
            Enter the 6-digit verification code sent to
          </CardDescription>
          <p className="mt-1 break-all text-sm font-medium text-foreground">
            {email || "your email address"}
          </p>
        </CardHeader>

        <CardContent className="px-6 pb-8 text-center sm:px-8">
          <form
            className="space-y-6"
            onSubmit={(event) => event.preventDefault()}
          >
            <div>
              <label
                className="mb-3 block text-center text-sm font-medium text-foreground/80"
                htmlFor="verification-code"
              >
                Verification code
              </label>
              <InputOTP
                id="verification-code"
                aria-label="6-digit verification code"
                autoComplete="one-time-code"
                inputMode="numeric"
                maxLength={6}
                pattern="[0-9]*"
              >
                <InputOTPGroup className="w-full justify-center gap-1.5 sm:gap-3">
                  {Array.from({ length: 6 }, (_, index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      className="size-8 rounded-lg border border-foreground/15 bg-background/70 text-lg font-semibold text-foreground shadow-sm sm:size-10 sm:rounded-xl lg:size-11"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>

            <Button
              type="submit"
              className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-background hover:brightness-110"
            >
              Verify email
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-foreground/65">
              Didn&apos;t receive the code?
            </span>{" "}
            <button
              type="button"
              className="font-semibold text-primary underline-offset-4 transition hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Resend code
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-foreground/50">
            Check your spam folder if the message isn&apos;t in your inbox.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
