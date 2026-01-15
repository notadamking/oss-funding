"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";

// Mock dependency data
const mockDependencies = [
  {
    name: "react",
    owner: "facebook",
    description: "A JavaScript library for building user interfaces",
    stars: 220000,
    fundingStatus: "well-funded" as const,
    monthlyFunding: 15000,
    riskScore: 12,
    dependents: 1500000,
  },
  {
    name: "lodash",
    owner: "lodash",
    description: "A modern JavaScript utility library",
    stars: 58000,
    fundingStatus: "moderate" as const,
    monthlyFunding: 2500,
    riskScore: 35,
    dependents: 180000,
  },
  {
    name: "chalk",
    owner: "chalk",
    description: "Terminal string styling done right",
    stars: 21000,
    fundingStatus: "underfunded" as const,
    monthlyFunding: 150,
    riskScore: 68,
    dependents: 85000,
  },
  {
    name: "debug",
    owner: "debug-js",
    description: "A tiny debugging utility",
    stars: 11000,
    fundingStatus: "critical" as const,
    monthlyFunding: 25,
    riskScore: 85,
    dependents: 120000,
  },
  {
    name: "minimist",
    owner: "minimistjs",
    description: "Parse argument options",
    stars: 5200,
    fundingStatus: "critical" as const,
    monthlyFunding: 0,
    riskScore: 92,
    dependents: 45000,
  },
];

const fundingStatusColors = {
  "well-funded": "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  moderate: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  underfunded: "bg-orange-500/10 text-orange-500 border-orange-500/20",
  critical: "bg-red-500/10 text-red-500 border-red-500/20",
};

const fundingStatusLabels = {
  "well-funded": "Well Funded",
  moderate: "Moderate",
  underfunded: "Underfunded",
  critical: "Critical",
};

export default function SponsorDependenciesPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const [repoUrl, setRepoUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [selectedDeps, setSelectedDeps] = useState<string[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState(100);

  const handleScan = () => {
    if (!repoUrl) return;
    setIsScanning(true);
    // Simulate scanning
    setTimeout(() => {
      setIsScanning(false);
      setHasScanned(true);
    }, 2000);
  };

  const toggleDependency = (name: string) => {
    setSelectedDeps((prev) =>
      prev.includes(name) ? prev.filter((d) => d !== name) : [...prev, name]
    );
  };

  const selectAllUnderfunded = () => {
    const underfunded = mockDependencies
      .filter((d) => d.fundingStatus === "underfunded" || d.fundingStatus === "critical")
      .map((d) => d.name);
    setSelectedDeps(underfunded);
  };

  if (isLoading) {
    return (
      <div className="container py-10">
        <div className="text-center text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container max-w-2xl py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            Fund Your Dependencies
          </h1>
          <p className="text-muted-foreground mt-2">
            Automatically discover and fund the open source projects your code depends on
          </p>
        </div>

        <Alert>
          <AlertDescription>
            Please sign in to analyze your dependencies and set up automated funding.
          </AlertDescription>
        </Alert>

        <div className="mt-6">
          <Button asChild>
            <Link href="/">Sign In</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="mb-8">
        <Button variant="ghost" className="-ml-4 mb-4" asChild>
          <Link href="/sponsor/dashboard">← Back to Dashboard</Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">
          Fund Your Dependencies
        </h1>
        <p className="text-muted-foreground mt-2">
          Link your repository to discover and fund the open source projects you depend on
        </p>
      </div>

      {/* Repo Scanner */}
      <Card className="terminal-card mb-8">
        <CardHeader>
          <CardTitle>Scan Repository</CardTitle>
          <CardDescription>
            Enter your GitHub or GitLab repository URL to analyze your dependency tree
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="repo-url" className="sr-only">
                Repository URL
              </Label>
              <Input
                id="repo-url"
                placeholder="https://github.com/your-org/your-repo"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
              />
            </div>
            <Button onClick={handleScan} disabled={isScanning || !repoUrl}>
              {isScanning ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Scanning...
                </>
              ) : (
                "Scan Dependencies"
              )}
            </Button>
          </div>
          {hasScanned && (
            <Alert className="mt-4">
              <AlertDescription>
                Found {mockDependencies.length} dependencies.{" "}
                {mockDependencies.filter((d) => d.fundingStatus === "critical" || d.fundingStatus === "underfunded").length}{" "}
                need funding support.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {hasScanned && (
        <>
          {/* Summary Stats */}
          <div className="grid gap-4 md:grid-cols-4 mb-8">
            <Card className="border-l-4 border-l-primary">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Dependencies
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">{mockDependencies.length}</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-emerald-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Well Funded
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-emerald-500">
                  {mockDependencies.filter((d) => d.fundingStatus === "well-funded").length}
                </p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-amber-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Underfunded
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-amber-500">
                  {mockDependencies.filter((d) => d.fundingStatus === "underfunded").length}
                </p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-red-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Critical
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-red-500">
                  {mockDependencies.filter((d) => d.fundingStatus === "critical").length}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Dependency List */}
          <Card className="terminal-card mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Dependencies</CardTitle>
                  <CardDescription>
                    Select dependencies to include in your funding allocation
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={selectAllUnderfunded}>
                  Select All Underfunded
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockDependencies.map((dep) => (
                  <div
                    key={dep.name}
                    className={`flex items-center justify-between p-4 rounded-lg border transition-colors cursor-pointer ${
                      selectedDeps.includes(dep.name)
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                    onClick={() => toggleDependency(dep.name)}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="checkbox"
                        checked={selectedDeps.includes(dep.name)}
                        onChange={() => toggleDependency(dep.name)}
                        className="h-4 w-4 rounded border-border"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/projects/${dep.owner}/${dep.name}`}
                            className="font-medium hover:text-primary"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {dep.owner}/{dep.name}
                          </Link>
                          <Badge
                            variant="outline"
                            className={fundingStatusColors[dep.fundingStatus]}
                          >
                            {fundingStatusLabels[dep.fundingStatus]}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {dep.description}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span>★ {dep.stars.toLocaleString()}</span>
                          <span>{dep.dependents.toLocaleString()} dependents</span>
                          <span>Risk: {dep.riskScore}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        ${dep.monthlyFunding.toLocaleString()}/mo
                      </p>
                      <p className="text-xs text-muted-foreground">
                        current funding
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Funding Configuration */}
          <Card className="terminal-card">
            <CardHeader>
              <CardTitle>Configure Funding</CardTitle>
              <CardDescription>
                Set your monthly budget and allocation strategy
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="budget">Monthly Budget</Label>
                <div className="flex items-center gap-4 mt-2">
                  <Input
                    id="budget"
                    type="number"
                    value={monthlyBudget}
                    onChange={(e) => setMonthlyBudget(Number(e.target.value))}
                    className="w-32"
                  />
                  <span className="text-muted-foreground">USD per month</span>
                </div>
              </div>

              {selectedDeps.length > 0 && (
                <div>
                  <Label>Allocation Preview</Label>
                  <p className="text-sm text-muted-foreground mb-4">
                    Based on risk score weighting
                  </p>
                  <div className="space-y-3">
                    {mockDependencies
                      .filter((d) => selectedDeps.includes(d.name))
                      .sort((a, b) => b.riskScore - a.riskScore)
                      .map((dep) => {
                        const totalRisk = mockDependencies
                          .filter((d) => selectedDeps.includes(d.name))
                          .reduce((sum, d) => sum + d.riskScore, 0);
                        const allocation = Math.round(
                          (dep.riskScore / totalRisk) * monthlyBudget
                        );
                        const percentage = Math.round(
                          (dep.riskScore / totalRisk) * 100
                        );
                        return (
                          <div key={dep.name}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium">
                                {dep.owner}/{dep.name}
                              </span>
                              <span className="text-sm text-muted-foreground">
                                ${allocation}/mo ({percentage}%)
                              </span>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              <Alert>
                <AlertDescription>
                  Funds are distributed weekly based on your allocation preferences.
                  A 3% platform fee applies to support platform operations.
                </AlertDescription>
              </Alert>

              <div className="flex justify-end gap-3">
                <Button variant="outline" asChild>
                  <Link href="/sponsor/dashboard">Cancel</Link>
                </Button>
                <Button disabled={selectedDeps.length === 0}>
                  Start Funding ({selectedDeps.length} projects)
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {!hasScanned && (
        <Card className="terminal-card">
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-muted-foreground"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">No Repository Scanned</h3>
            <p className="text-muted-foreground mb-4">
              Enter a repository URL above to analyze your dependencies and see which
              projects need funding support.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
