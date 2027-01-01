import Link from "next/link";

import { ArrowRight, ArrowDown } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24">
      <div className="pointer-events-none absolute -left-40 top-12 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
        <div className="max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-sm text-foreground">
            A clearer way to learn code
          </div>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            See your code run,{" "}
            <span className="text-primary">one step at a time.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-foreground/75">
            Turn a source file into a visual execution trace. Follow variable
            changes, comparisons, and the final result as your program unfolds.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/playground"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-medium text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Try the playground
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-lg px-4 py-3 font-medium text-foreground/80 transition hover:text-foreground"
            >
              See how it works
              <ArrowDown className="size-4" />
            </Link>
          </div>
          <p className="mt-5 text-sm text-foreground/55">
            Upload a code file and trace with LearnByTrace
          </p>
        </div>
      </div>
    </section>
  );
}
