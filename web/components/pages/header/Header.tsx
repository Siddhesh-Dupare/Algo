"use client";

import Link from "next/link";

import GitHub from "@/components/src/assets/Github";
import ThemeToggler from "../theme-toggler/ThemeToggler";

import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";

export default function Header() {

  return (
    <div className="flex justify-around items-center">
      <div className="text-foreground">
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink
                className={navigationMenuTriggerStyle()}
                render={<Link href="/">Home</Link>}
              />
            </NavigationMenuItem>

            <NavigationMenuItem>
              <NavigationMenuLink
                className={navigationMenuTriggerStyle()}
                render={<Link href="/">Playground</Link>}
              />
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>

      <div className="flex items-center">
        <GitHub className="w-8 h-8 text-foreground transition-colors cursor-pointer" />
        <ThemeToggler />
      </div>
    </div>
  );
}
