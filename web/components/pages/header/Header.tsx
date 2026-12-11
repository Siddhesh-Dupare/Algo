"use client";

import { Separator } from "@/components/ui/separator";

import ThemeToggler from "../theme-toggler/ThemeToggler";
import HeaderNavigation from "./HeaderNavigation";

export default function Header() {

  return (
    <div className="mx-5 my-2 flex justify-between items-center">
      <HeaderNavigation />

      <div className="flex justify-center items-center gap-2">
        <Separator orientation="vertical" className="h-7 bg-secondary" />
        <ThemeToggler />
      </div>
    </div>
  );
}
