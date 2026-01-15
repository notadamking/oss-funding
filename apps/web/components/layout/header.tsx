"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";
import { forwardRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { SignInButton, UserButton } from "@/components/auth";
import { ThemeToggle } from "@/components/theme-toggle";

export function Header() {
  const { isAuthenticated, isLoading, user } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full glass">
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      <div className="container flex h-16 max-w-screen-2xl items-center">
        <div className="mr-4 flex">
          {/* Logo */}
          <Link href="/" className="mr-8 flex items-center gap-3 group">
            {/* Terminal icon */}
            <div className="relative w-8 h-8 rounded bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <svg
                className="w-4 h-4 text-primary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              {/* Glow effect on hover */}
              <div className="absolute inset-0 rounded bg-primary/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <span className="font-mono font-semibold text-sm tracking-tight">
              OSS<span className="text-primary">_</span>Funding
            </span>
          </Link>

          {/* Navigation */}
          <NavigationMenu className="hidden md:flex">
            <NavigationMenuList className="gap-1">
              <NavigationMenuItem>
                <NavigationMenuTrigger className="font-mono text-xs uppercase tracking-wider bg-transparent hover:bg-muted/50 data-[state=open]:bg-muted/50">
                  Projects
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid gap-2 p-4 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
                    <li className="row-span-3">
                      <NavigationMenuLink asChild>
                        <a
                          className="group flex h-full w-full select-none flex-col justify-end rounded terminal-card p-6 no-underline outline-none transition-all hover:border-primary/50 hover:bg-primary/5"
                          href="/projects"
                        >
                          <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 group-hover:scale-110 transition-all">
                            <svg
                              className="w-5 h-5 text-primary group-hover:text-primary transition-colors"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                              />
                            </svg>
                          </div>
                          <div className="mb-2 text-sm font-mono font-medium group-hover:text-primary transition-colors">
                            Explore Projects
                          </div>
                          <p className="text-xs leading-relaxed text-muted-foreground font-mono group-hover:text-muted-foreground/80 transition-colors">
                            Discover open source projects seeking funding and support.
                          </p>
                        </a>
                      </NavigationMenuLink>
                    </li>
                    <ListItem href="/projects/claim" title="Claim Project">
                      Register your open source project to receive funding.
                    </ListItem>
                    <ListItem href="/projects/my" title="My Projects">
                      Manage projects you maintain.
                    </ListItem>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger className="font-mono text-xs uppercase tracking-wider bg-transparent hover:bg-muted/50 data-[state=open]:bg-muted/50">
                  Sponsors
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-2 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                    <ListItem href="/sponsor" title="Become a Sponsor">
                      Support open source projects that matter to you.
                    </ListItem>
                    <ListItem href="/sponsor/dashboard" title="Dashboard">
                      Track your contributions and impact.
                    </ListItem>
                    <ListItem href="/sponsor/dependencies" title="Dependencies">
                      Automatically fund your project&apos;s dependencies.
                    </ListItem>
                    <ListItem href="/sponsor/settings" title="Settings">
                      Configure your sponsorship preferences.
                    </ListItem>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    href="/docs"
                    className={cn(
                      navigationMenuTriggerStyle(),
                      "font-mono text-xs uppercase tracking-wider bg-transparent hover:bg-muted/50"
                    )}
                  >
                    Docs
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Right side */}
        <div className="flex flex-1 items-center justify-end gap-3">
          {/* Status indicator */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded border border-border/50 bg-muted/30">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              Live
            </span>
          </div>

          <nav className="flex items-center gap-2">
            <ThemeToggle />
            {isLoading ? (
              <Button variant="ghost" disabled className="font-mono text-xs">
                Loading...
              </Button>
            ) : isAuthenticated ? (
              <UserButton user={user} />
            ) : (
              <>
                <SignInButton variant="ghost" className="font-mono text-xs uppercase tracking-wider" />
                <Button asChild className="cyber-button h-9 px-4 rounded text-xs">
                  <Link href="/projects/claim">Get Started</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}

const ListItem = forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a"> & { title: string }
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <a
          ref={ref}
          className={cn(
            "block select-none space-y-1 rounded p-3 leading-none no-underline outline-none transition-all",
            "border border-transparent hover:border-border hover:bg-muted/50",
            className
          )}
          {...props}
        >
          <div className="text-xs font-mono font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-[11px] leading-relaxed text-muted-foreground font-mono mt-1.5">
            {children}
          </p>
        </a>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";
