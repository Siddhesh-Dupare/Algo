"use client";

import { X } from "lucide-react";
import { useState } from "react";

export default function DevelopmentNotice() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Development notice"
      className="mx-4 my-3 flex shrink-0 items-start gap-3 rounded-xl border border-primary/20 bg-primary/10 px-4 py-3 sm:mx-8 sm:items-center sm:px-5"
    >
      <div className="min-w-0 flex-1 text-sm leading-6 text-foreground/80">
        <p>
          <span className="font-semibold text-foreground">
            LearnByTrace is in active development.
          </span>{" "}
          Some features may be incomplete or not work as expected. Feedback, bug
          reports, and contributions are welcome.
        </p>
        <a
          href="https://github.com/Siddhesh-Dupare/Algo"
          target="_blank"
          rel="noreferrer"
          className="mt-1 inline-flex font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Share feedback or contribute on GitHub
        </a>
      </div>
      <button
        type="button"
        onClick={() => setIsVisible(false)}
        aria-label="Dismiss development notice"
        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-foreground/65 transition hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <X className="size-4" />
      </button>
    </aside>
  );
}
