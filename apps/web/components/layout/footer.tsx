import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  return (
    <footer className="border-t">
      <div className="container py-8 md:py-12">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">OSS Funding</h3>
            <p className="text-sm text-muted-foreground">
              Sustainably fund, coordinate, and manage open source software projects.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Projects</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/projects" className="text-muted-foreground hover:text-foreground">
                  Explore Projects
                </Link>
              </li>
              <li>
                <Link href="/projects/claim" className="text-muted-foreground hover:text-foreground">
                  Claim a Project
                </Link>
              </li>
              <li>
                <Link href="/projects/trending" className="text-muted-foreground hover:text-foreground">
                  Trending
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Sponsors</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/sponsor" className="text-muted-foreground hover:text-foreground">
                  Become a Sponsor
                </Link>
              </li>
              <li>
                <Link href="/sponsor/dependencies" className="text-muted-foreground hover:text-foreground">
                  Fund Dependencies
                </Link>
              </li>
              <li>
                <Link href="/sponsor/bounties" className="text-muted-foreground hover:text-foreground">
                  Bounties
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/docs" className="text-muted-foreground hover:text-foreground">
                  Documentation
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-foreground">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted-foreground hover:text-foreground">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <Separator className="my-8" />
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} OSS Funding. All rights reserved.
          </p>
          <div className="flex gap-4">
            <Link href="/privacy" className="text-sm text-muted-foreground hover:text-foreground">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-sm text-muted-foreground hover:text-foreground">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
