import Link from "next/link";

import HeaderNavigation from "./HeaderNavigation";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-foreground/10 bg-background/85 px-4 backdrop-blur-xl sm:px-8">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 sm:h-[4.5rem]">
        <HeaderNavigation />

        <Link
          href="/api/signup"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-base"
        >
          Get Free Access
        </Link>
      </div>
    </header>
  );
}
