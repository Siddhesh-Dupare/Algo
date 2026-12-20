"use client";

import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import Google from "@/components/icons/Google";
import GitHub from "@/components/icons/GitHub";
import PileUp from "@/public/Pile_Up.jpg";

export default function AuthLayout({
  children,
  formTitle,
  formName,
  formDescription,
  navLink,
}: {
  children: React.ReactNode;
  formTitle: string;
  formName: string;
  formDescription: string;
  navLink: string;
}) {
  function handleGoogleLogin() {
    window.location.href = "http://localhost:5000/api/auth/google";
  }
  return (
    <div className="min-h-screen flex">
      <div className="flex flex-1 justify-center items-center mx-4">
        <div className="w-full max-w-sm">
          <div className="my-5">
            <h1 className="text-2xl">LearnbyTrace</h1>
          </div>

          <div className="space-y-4 my-5">
            <h1 className="text-6xl">{formTitle}</h1>
            <p className="text-secondary">
              {formDescription} have an account?{" "}
              <Link className="text-foreground underline" href={navLink}>
                {formName}
              </Link>
            </p>
          </div>

          <div className="my-6 space-y-4">
            <Button
              className="bg-secondary py-5 w-full rounded-full cursor-pointer"
              variant="outline"
              onClick={handleGoogleLogin}
            >
              <Google data-icon="inline-start" />
              Continue with Google
            </Button>
            <Button
              className="bg-secondary py-5 w-full rounded-full cursor-pointer"
              variant="outline"
            >
              <GitHub data-icon="inline-start" />
              Continue with Github
            </Button>
          </div>

          <div className="flex items-center justify-center gap-2 my-4">
            <Separator className="h-1 text-secondary" />
            OR
            <Separator className="h-1 text-secondary" />
          </div>

          <div className="my-6 space-y-5">{children}</div>
        </div>
      </div>
      <div className="relative md:flex-1 hidden md:block h-screen">
        <Image
          className="w-full h-full object-contain"
          src={PileUp}
          priority
          alt="Paper Image"
        />
      </div>
    </div>
  );
}
