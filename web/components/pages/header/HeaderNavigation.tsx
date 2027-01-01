"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function HeaderNavigation() {
  const pathName = usePathname();

  const navItems = [
    { name: "Home", path: "/" },
    { name: "Playground", path: "/playground" },
  ];

  return (
    <nav aria-label="Main navigation" className="flex items-center gap-1">
      {navItems.map((item) => {
        const isActive = pathName === item.path;

        return (
          <Link
            key={item.name}
            href={item.path}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              isActive
                ? "bg-primary/15 text-foreground"
                : "text-foreground/70 hover:bg-foreground/5 hover:text-foreground"
            }`}
          >
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}
