import Link from "next/link";

export default function HeaderNavigation() {
  return (
    <nav
      aria-label="Main navigation"
      className="flex items-center gap-1 rounded-xl border border-foreground/10 bg-secondary/35 p-1"
    >
      <Link
        href="/"
        className="hidden rounded-lg px-3 py-2 text-sm font-medium text-foreground/70 transition hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:inline-flex"
      >
        Home
      </Link>
      <Link
        href="/playground"
        className="rounded-lg bg-foreground/5 px-3 py-2 text-sm font-medium text-foreground transition hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-4"
      >
        Playground
      </Link>
    </nav>
  );
}
