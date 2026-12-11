"use client";

import { useTheme } from "next-themes";

import Sun from "@/components/src/assets/Sun";

export default function ThemeToggler() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  function handleTheme() {
    setTheme(isDark ? "light" : "dark");
  }

  return (
    <Sun onClick={handleTheme} isDark={isDark} />
  );
}
