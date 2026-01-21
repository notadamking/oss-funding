"use client";

import Link from "next/link";
import { Book, Github } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-background)' }}>
      <div className="container flex h-14 items-center px-4 max-w-7xl mx-auto">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Book className="h-5 w-5" />
          <span className="hidden sm:inline-block">OSS Funding Docs</span>
        </Link>

        <div className="flex flex-1 items-center justify-end gap-2">
          <Link
            href="/"
            className="text-sm px-3 py-2 rounded-md transition-colors"
            style={{ color: 'var(--color-muted-foreground)' }}
          >
            Home
          </Link>
          <Link
            href="/getting-started/claiming-projects"
            className="text-sm px-3 py-2 rounded-md transition-colors"
            style={{ color: 'var(--color-muted-foreground)' }}
          >
            Getting Started
          </Link>
          <Link
            href="/guides/sponsorship-tiers"
            className="text-sm px-3 py-2 rounded-md transition-colors"
            style={{ color: 'var(--color-muted-foreground)' }}
          >
            Guides
          </Link>
          <Link
            href="/api/schema"
            className="text-sm px-3 py-2 rounded-md transition-colors"
            style={{ color: 'var(--color-muted-foreground)' }}
          >
            API
          </Link>

          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 transition-colors"
            style={{ color: 'var(--color-muted-foreground)' }}
          >
            <Github className="h-5 w-5" />
            <span className="sr-only">GitHub</span>
          </a>
        </div>
      </div>
    </header>
  );
}
