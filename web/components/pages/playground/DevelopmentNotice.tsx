"use client";

import { useState } from "react";

import { X } from "lucide-react";

export default function DevelopmentNotice() {
  const [isVisible, setIsVisible] = useState(true);
  if (!isVisible) return null;
  return (
    <aside
      aria-label="Development notice"
      className="relative z-10 px-6 py-4 my-3 flex rounded-xl bg-secondary">
      <div className="min-w-0 text-sm leading-6 text-foreground/80">
        <p>
          <span className="font-semibold text-foreground">
            LearnByTrace is in active development.
          </span>{" "}
          Some features may be incomplete or not work as expected. Feedback, bug
          reports, and contributions are welcome.
        </p>
        <a
          href="https://github.com/Siddhesh-Dupare/LearnByTrace.git"
          target="_black"
          rel="noreferrer"
          className="mt-1 inline-flex font-medium text-primary underline-offset-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            Share feedback or contribute on GitHub
          </a>
      </div>
      <button
        type="button"
        onClick={() => setIsVisible(false)}
        aria-label="Dismiss development notice"
        className="text-foreground"
      >
        <div className="border border-foreground p-2 cursor-pointer rounded-md">
          <X className="size-4" aria-hidden="true" />
        </div>

      </button>
    </aside>
  );
}
