import {
  ArrowDown,
  ArrowRight,
  Braces,
  GitBranch,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

import Header from "@/components/pages/header/Header";

export default function Home() {
  return (
    <div className="min-h-full">
      <Header />
      <section className="relative overflow-hidden px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24">
        <div className="pointer-events-none absolute -left-40 top-12 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
          <div className="max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-sm text-foreground">
              <Sparkles className="size-4 text-primary" />A clearer way to learn
              code
            </div>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              See your code run,{" "}
              <span className="text-primary">one step at a time.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-foreground/75">
              Turn a source file into a visual execution trace. Follow variable
              changes, comparisons, and the final result as your program
              unfolds.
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
              Upload a code file and explore an AI-generated trace.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-4 rounded-3xl bg-primary/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-2xl border border-foreground/10 bg-secondary/80 shadow-2xl shadow-black/20 backdrop-blur">
              <div className="flex items-center justify-between border-b border-foreground/10 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5" aria-hidden="true">
                    <span className="size-2.5 rounded-full bg-foreground/25" />
                    <span className="size-2.5 rounded-full bg-foreground/25" />
                    <span className="size-2.5 rounded-full bg-foreground/25" />
                  </div>
                  <span className="font-mono text-xs text-foreground/65">
                    example.js
                  </span>
                </div>
                <span className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
                  Example trace
                </span>
              </div>

              <div className="grid sm:grid-cols-[1fr_0.9fr]">
                <div className="border-b border-foreground/10 p-5 sm:border-b-0 sm:border-r">
                  <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-foreground/50">
                    <Braces className="size-4" />
                    Source
                  </div>
                  <div className="space-y-2 font-mono text-xs leading-6 sm:text-sm">
                    <p className="text-foreground/40">
                      <span className="mr-4">1</span>const values = [4, 8, 2];
                    </p>
                    <p className="rounded-md bg-primary/15 px-2 text-foreground">
                      <span className="mr-2 text-primary">2</span>
                      let largest = values[0];
                    </p>
                    <p className="text-foreground/40">
                      <span className="mr-4">3</span>for (const value of values){" "}
                      {"{"}
                    </p>
                    <p className="text-foreground/40">
                      <span className="mr-4">4</span> if (value &gt; largest)
                    </p>
                    <p className="text-foreground/40">
                      <span className="mr-4">5</span> largest = value;
                    </p>
                  </div>
                </div>

                <div className="p-5">
                  <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-foreground/50">
                    <GitBranch className="size-4" />
                    Trace
                  </div>
                  <div className="space-y-3">
                    <div className="rounded-lg border border-foreground/10 bg-background/50 p-3">
                      <p className="text-xs text-foreground/50">
                        INITIAL VALUE
                      </p>
                      <p className="mt-1 font-mono text-sm text-foreground">
                        largest <span className="text-primary">= 4</span>
                      </p>
                    </div>
                    <div className="rounded-lg border border-primary/30 bg-primary/10 p-3">
                      <p className="text-xs text-primary">COMPARISON</p>
                      <p className="mt-1 font-mono text-sm text-foreground">
                        8 &gt; 4 <span className="text-primary">true</span>
                      </p>
                    </div>
                    <div className="rounded-lg border border-foreground/10 bg-background/50 p-3">
                      <p className="text-xs text-foreground/50">RESULT</p>
                      <p className="mt-1 font-mono text-sm text-foreground">
                        largest <span className="text-primary">= 8</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-foreground/10 px-5 py-3 text-xs text-foreground/55">
                <span className="size-1.5 rounded-full bg-primary" />
                Follow each step as the program state changes
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="border-t border-foreground/10 bg-secondary/25 px-5 py-16 sm:px-8 sm:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              From source code to a clearer picture.
            </h2>
            <p className="mt-4 leading-7 text-foreground/70">
              Focus on what your program is doing, without losing your place in
              the logic.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Choose a code file",
                description:
                  "Start with a source file in a supported language and open it in the playground.",
              },
              {
                number: "02",
                title: "Generate a trace",
                description:
                  "AlgoLens turns the code into an ordered view of its important execution steps.",
              },
              {
                number: "03",
                title: "Follow each change",
                description:
                  "Explore the values, decisions, and result that make the program work.",
              },
            ].map((step) => (
              <article
                key={step.number}
                className="rounded-xl border border-foreground/10 bg-background/50 p-6"
              >
                <span className="font-mono text-sm text-primary">
                  {step.number}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 leading-7 text-foreground/65">
                  {step.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-2xl border border-primary/20 bg-primary/10 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                Ready to follow the flow?
              </h2>
              <p className="mt-1 text-foreground/70">
                Open the playground and try a code file.
              </p>
            </div>
            <Link
              href="/playground"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-primary/40 px-4 py-2.5 font-medium text-foreground transition hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Open playground
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
