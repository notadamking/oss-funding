import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="container flex flex-col items-center justify-center gap-4 py-24 md:py-32">
        <Badge variant="secondary" className="mb-4">
          Open Source Sustainability Platform
        </Badge>
        <h1 className="text-center text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
          Fund the open source
          <br />
          <span className="text-muted-foreground">you depend on</span>
        </h1>
        <p className="max-w-2xl text-center leading-normal text-muted-foreground sm:text-xl sm:leading-8">
          A platform to sustainably fund, coordinate, and manage open source software projects.
          Support maintainers, fund dependencies, and ensure the sustainability of the software you rely on.
        </p>
        <div className="flex gap-4 mt-4">
          <Button size="lg" asChild>
            <Link href="/projects">Explore Projects</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/projects/claim">Claim Your Project</Link>
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="container py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need for OSS sustainability
          </h2>
          <p className="mt-4 text-muted-foreground">
            Tools for maintainers, sponsors, and the entire open source ecosystem.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Project Claiming</CardTitle>
              <CardDescription>
                Verify ownership of your open source projects through GitHub, GitLab, or other VCS platforms.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>Token or PR-based verification</li>
                <li>OAuth admin access check</li>
                <li>7-day delayed payouts for security</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Dependency Funding</CardTitle>
              <CardDescription>
                Automatically fund the open source libraries your projects depend on.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>Dependency graph visualization</li>
                <li>Sustainability risk metrics</li>
                <li>Automated downstream allocation</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bounties</CardTitle>
              <CardDescription>
                Create bounties for issues and PRs to incentivize contributions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>Issue and PR bounties</li>
                <li>Review acknowledgment rewards</li>
                <li>Automatic payout on merge</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Governance Signals</CardTitle>
              <CardDescription>
                Advisory voting system for sponsors to signal priorities.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>Quadratic voting weighted by contribution</li>
                <li>Attention tokens for engagement</li>
                <li>Maintainers retain full authority</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Transparency</CardTitle>
              <CardDescription>
                All allocations, buffers, and funding flows are auditable and visible.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>Full audit trail</li>
                <li>Public funding dashboards</li>
                <li>Real-time notifications</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sustainability Metrics</CardTitle>
              <CardDescription>
                Track the health and sustainability of open source projects.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>Runway calculations</li>
                <li>Bus factor indicators</li>
                <li>OSS risk scoring</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-16 md:py-24">
        <Card className="bg-muted/50">
          <CardContent className="flex flex-col items-center gap-4 p-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              Ready to support open source?
            </h2>
            <p className="max-w-2xl text-muted-foreground">
              Whether you&apos;re a maintainer looking to receive funding or a sponsor wanting to support
              the projects you depend on, get started today.
            </p>
            <div className="flex gap-4 mt-4">
              <Button size="lg" asChild>
                <Link href="/signup">Create Account</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/docs">Learn More</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
