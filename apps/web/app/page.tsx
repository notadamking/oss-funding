import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-grid" />
        <div className="absolute inset-0 bg-gradient-mesh" />

        {/* Decorative Elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500/10 rounded-full blur-[100px] animate-pulse-glow" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-[120px] animate-pulse-glow animation-delay-300" />

        <div className="container relative z-10 py-24 md:py-32">
          <div className="max-w-4xl">
            {/* Terminal-style badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 terminal-card rounded opacity-0 animate-fade-up">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                Open Source Sustainability Platform
              </span>
            </div>

            {/* Main headline with serif display font */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[0.9] opacity-0 animate-fade-up animation-delay-100">
              Fund the
              <br />
              <span className="text-gradient-cyan">open source</span>
              <br />
              you depend on
            </h1>

            {/* Subheadline */}
            <p className="mt-8 max-w-xl text-lg text-muted-foreground leading-relaxed font-mono opacity-0 animate-fade-up animation-delay-200">
              A platform to sustainably fund, coordinate, and manage open source
              software projects. Support maintainers, fund dependencies, and
              ensure the sustainability of critical infrastructure.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 mt-10 opacity-0 animate-fade-up animation-delay-300">
              <Link href="/projects">
                <Button
                  size="lg"
                  className="cyber-button h-12 px-8 rounded text-sm"
                >
                  Explore Projects
                </Button>
              </Link>
              <Link href="/projects/claim">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 px-8 rounded text-sm border-border hover:border-primary hover:text-primary transition-colors"
                >
                  Claim Your Project
                </Button>
              </Link>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-8 mt-16 pt-8 border-t border-border/50 opacity-0 animate-fade-up animation-delay-400">
              <div>
                <div className="text-3xl font-bold font-mono text-gradient-cyan">
                  $2.4M+
                </div>
                <div className="text-xs text-muted-foreground font-mono mt-1 uppercase tracking-wider">
                  Total Funded
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold font-mono text-gradient-amber">
                  1,200+
                </div>
                <div className="text-xs text-muted-foreground font-mono mt-1 uppercase tracking-wider">
                  Projects
                </div>
              </div>
              <div>
                <div className="text-3xl font-bold font-mono text-gradient-cyan">
                  850+
                </div>
                <div className="text-xs text-muted-foreground font-mono mt-1 uppercase tracking-wider">
                  Sponsors
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-24 md:py-32">
        <div className="absolute inset-0 bg-muted/30" />
        <div className="container relative z-10">
          {/* Section header */}
          <div className="max-w-2xl mb-16">
            <div className="text-xs font-mono uppercase tracking-wider text-primary mb-4 opacity-0 animate-fade-up">
              // Platform Features
            </div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight opacity-0 animate-fade-up animation-delay-100">
              Everything you need for
              <br />
              <span className="text-gradient-cyan">OSS sustainability</span>
            </h2>
          </div>

          {/* Feature cards grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Project Claiming */}
            <div className="group terminal-card rounded-lg p-6 hover-lift opacity-0 animate-fade-up animation-delay-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded bg-amber-500/10 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-amber-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold">Project Claiming</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4 font-mono">
                Verify ownership through GitHub, GitLab, or VCS platforms with
                secure 7-day delayed payouts.
              </p>
              <ul className="space-y-2 text-xs text-muted-foreground font-mono">
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Token or PR-based verification
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  OAuth admin access check
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  7-day delayed payouts
                </li>
              </ul>
            </div>

            {/* Dependency Funding */}
            <div className="group terminal-card rounded-lg p-6 hover-lift opacity-0 animate-fade-up animation-delay-300">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-primary"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold">Dependency Funding</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4 font-mono">
                Automatically fund the open source libraries your projects
                depend on.
              </p>
              <ul className="space-y-2 text-xs text-muted-foreground font-mono">
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Dependency graph visualization
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Sustainability risk metrics
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Automated downstream allocation
                </li>
              </ul>
            </div>

            {/* Attention Tokens */}
            <div className="group terminal-card rounded-lg p-6 hover-lift opacity-0 animate-fade-up animation-delay-400">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded bg-amber-500/10 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-amber-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold">Attention Tokens</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4 font-mono">
                Sponsors signal priorities on issues and PRs with monthly tokens.
              </p>
              <ul className="space-y-2 text-xs text-muted-foreground font-mono">
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Monthly token allocation
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Vote on issues and PRs
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Advisory signals only
                </li>
              </ul>
            </div>

            {/* Governance Signals */}
            <div className="group terminal-card rounded-lg p-6 hover-lift opacity-0 animate-fade-up animation-delay-500">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-primary"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold">Governance Signals</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4 font-mono">
                Advisory voting system for sponsors to signal priorities.
              </p>
              <ul className="space-y-2 text-xs text-muted-foreground font-mono">
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Quadratic voting by contribution
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Attention tokens for engagement
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Maintainers retain authority
                </li>
              </ul>
            </div>

            {/* Transparency */}
            <div className="group terminal-card rounded-lg p-6 hover-lift opacity-0 animate-fade-up animation-delay-600">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded bg-amber-500/10 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-amber-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold">Transparency</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4 font-mono">
                All allocations, buffers, and funding flows are auditable.
              </p>
              <ul className="space-y-2 text-xs text-muted-foreground font-mono">
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Full audit trail
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Public funding dashboards
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Real-time notifications
                </li>
              </ul>
            </div>

            {/* Sustainability Metrics */}
            <div className="group terminal-card rounded-lg p-6 hover-lift opacity-0 animate-fade-up animation-delay-700">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-primary"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold">
                  Sustainability Metrics
                </h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4 font-mono">
                Track the health and sustainability of open source projects.
              </p>
              <ul className="space-y-2 text-xs text-muted-foreground font-mono">
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Runway calculations
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  Bus factor indicators
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1 h-1 bg-primary rounded-full" />
                  OSS risk scoring
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 md:py-32">
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background" />

        <div className="container relative z-10">
          <div className="terminal-card rounded-xl p-12 md:p-16 text-center opacity-0 animate-fade-up">
            {/* Decorative corner elements */}
            <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-primary/50" />
            <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-primary/50" />
            <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-primary/50" />
            <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-primary/50" />

            <div className="text-xs font-mono uppercase tracking-wider text-primary mb-4">
              // Get Started
            </div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
              Ready to support
              <br />
              <span className="text-gradient-cyan">open source</span>?
            </h2>
            <p className="max-w-xl mx-auto text-muted-foreground font-mono mb-10">
              Whether you&apos;re a maintainer looking to receive funding or a
              sponsor wanting to support the projects you depend on, get started
              today.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/signup">
                <Button
                  size="lg"
                  className="cyber-button h-12 px-8 rounded text-sm"
                >
                  Create Account
                </Button>
              </Link>
              <Link href="/docs">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 px-8 rounded text-sm border-border hover:border-primary hover:text-primary transition-colors"
                >
                  Read Documentation
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
