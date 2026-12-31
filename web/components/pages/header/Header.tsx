import { ArrowUpRight, Braces } from "lucide-react";
import Link from "next/link";

import HeaderNavigation from "./HeaderNavigation";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-foreground/10 bg-background/85 px-4 backdrop-blur-xl sm:px-8">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 sm:h-[4.5rem]">
        <Link
          href="/"
          className="group inline-flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          aria-label="AlgoLens home"
        >
          <span className="flex size-9 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary transition group-hover:bg-primary/15">
            <Braces className="size-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Algo<span className="text-primary">Lens</span>
          </span>
        </Link>

        <HeaderNavigation />

        <Link
          href="/playground"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-4 sm:py-2.5 sm:text-base"
        >
          <span className="sm:hidden">Try it</span>
          <span className="hidden sm:inline">Try the playground</span>
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </header>
  );
}
