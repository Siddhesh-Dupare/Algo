"use client";

import Link from "next/link";

import { Separator } from "@/components/ui/separator";

import ThemeToggler from "../theme-toggler/ThemeToggler";
import HeaderNavigation from "./HeaderNavigation";

export default function Header() {
  return (
    <div className="mx-5 my-2 flex justify-between items-center">
      <HeaderNavigation />

      <div className="flex justify-center items-center gap-2">
        <div className="flex gap-4">
          <Link href="/api/signup">Sign Up</Link>
          <Link href="/api/signin">Sign In</Link>
        </div>
        <Separator orientation="vertical" className="h-7 bg-secondary" />
        <ThemeToggler />
      </div>
    </div>
  );
}
