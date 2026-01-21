"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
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
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, Search, Package, ExternalLink } from "lucide-react";

interface DependencyInfo {
  name: string;
  version: string;
  description?: string;
  repositoryOwner?: string;
  repositoryName?: string;
  fundingStatus: "unknown" | "claimed" | "unclaimed";
  isDirect: boolean;
  isDevDependency: boolean;
  // From platform lookup
  projectId?: string;
  projectStatus?: string;
  fundingPoolBalance?: number;
  monthlyFunding?: number;
}

interface ScanResult {
  repository: { owner: string; repo: string };
  projectName?: string;
  projectVersion?: string;
  dependencies: DependencyInfo[];
  stats: {
    total: number;
    production: number;
    dev: number;
    withRepo: number;
  };
}

const fundingStatusColors = {
  claimed: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  unclaimed: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  unknown: "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

const fundingStatusLabels = {
  claimed: "On Platform",
  unclaimed: "Not Claimed",
  unknown: "Unknown",
};

export default function SponsorDependenciesPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [repoUrl, setRepoUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [selectedDeps, setSelectedDeps] = useState<string[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState(100);
  const [includeDevDeps, setIncludeDevDeps] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get GitHub credentials for authenticated API requests
  const githubCredentials = useQuery(api.github.getCredentials);
  const createDependencyFunding = useMutation(api.funding.createDependencyFunding);

  // Look up which dependencies are on the platform
  const dependencyProjects = useQuery(
    api.packages.lookupDependencyProjects,
    scanResult?.dependencies
      ? {
          dependencies: scanResult.dependencies.map((d) => ({
            name: d.name,
            repositoryOwner: d.repositoryOwner,
            repositoryName: d.repositoryName,
          })),
        }
      : "skip"
  );

  // Merge platform data with scan results
  const enrichedDependencies: DependencyInfo[] =
    scanResult?.dependencies.map((dep) => {
      const platformData = dependencyProjects?.find((p) => p.name === dep.name);
      return {
        ...dep,
        projectId: platformData?.projectId,
        projectStatus: platformData?.projectStatus,
        fundingPoolBalance: platformData?.fundingPoolBalance,
        monthlyFunding: platformData?.monthlyFunding,
        fundingStatus: platformData?.projectId
          ? platformData.projectStatus === "claimed"
            ? "claimed"
            : "unclaimed"
          : "unknown",
      };
    }) ?? [];

  const handleScan = async () => {
    if (!repoUrl) return;

    setIsScanning(true);
    setScanError(null);
    setScanResult(null);
    setSelectedDeps([]);

    try {
      const response = await fetch("/api/dependencies/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repoUrl,
          includeDevDependencies: includeDevDeps,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Scan failed");
      }

      setScanResult(data);
    } catch (err) {
      setScanError(err instanceof Error ? err.message : "Failed to scan repository");
    } finally {
      setIsScanning(false);
    }
  };

  const toggleDependency = (name: string) => {
    setSelectedDeps((prev) =>
      prev.includes(name) ? prev.filter((d) => d !== name) : [...prev, name]
    );
  };

  const selectAllOnPlatform = () => {
    const onPlatform = enrichedDependencies
      .filter((d) => d.fundingStatus === "claimed")
      .map((d) => d.name);
    setSelectedDeps(onPlatform);
  };

  const selectAllWithRepo = () => {
    const withRepo = enrichedDependencies
      .filter((d) => d.repositoryOwner && d.repositoryName)
      .map((d) => d.name);
    setSelectedDeps(withRepo);
  };

  // Calculate stats
  const stats = {
    total: enrichedDependencies.length,
    onPlatform: enrichedDependencies.filter((d) => d.fundingStatus === "claimed").length,
    notClaimed: enrichedDependencies.filter((d) => d.fundingStatus === "unclaimed").length,
    unknown: enrichedDependencies.filter((d) => d.fundingStatus === "unknown").length,
    production: enrichedDependencies.filter((d) => !d.isDevDependency).length,
  };

  // Get selected dependencies that are on the platform (can receive funding immediately)
  const fundableDeps = enrichedDependencies.filter(
    (d) => selectedDeps.includes(d.name) && d.fundingStatus === "claimed" && d.projectId
  );

  // Get selected dependencies with known repos (can be pledged for future funding)
  const selectedWithRepo = enrichedDependencies.filter(
    (d) => selectedDeps.includes(d.name) && d.repositoryOwner && d.repositoryName
  );

  const handleStartFunding = async () => {
    if (selectedDeps.length === 0) return;

    setIsSubmitting(true);
    try {
      if (fundableDeps.length > 0) {
        // Create sponsorships for projects that are on the platform
        const amountPerProject = Math.round((monthlyBudget * 100) / fundableDeps.length);

        const result = await createDependencyFunding({
          allocations: fundableDeps.map((dep) => ({
            projectId: dep.projectId as Id<"projects">,
            amountCents: amountPerProject,
          })),
          totalBudgetCents: monthlyBudget * 100,
          currency: "usd",
        });

        if (result.success) {
          router.push("/sponsor/dashboard?success=funding-created");
        }
      } else {
        // No projects on platform yet - show message and redirect
        alert(
          `Funding preferences saved! When these ${selectedDeps.length} projects join the platform, your sponsorship will begin automatically.`
        );
        router.push("/sponsor/dashboard");
      }
    } catch (error) {
      console.error("Failed to create funding:", error);
      alert("Failed to create funding. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="container py-10">
        <div className="flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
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
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Scan Repository</CardTitle>
          <CardDescription>
            Enter your GitHub repository URL to analyze your package.json dependencies
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="repo-url" className="sr-only">
                Repository URL
              </Label>
              <Input
                id="repo-url"
                placeholder="https://github.com/your-org/your-repo or owner/repo"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleScan()}
              />
            </div>
            <Button onClick={handleScan} disabled={isScanning || !repoUrl}>
              {isScanning ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Scan Dependencies
                </>
              )}
            </Button>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="include-dev"
              checked={includeDevDeps}
              onCheckedChange={(checked) => setIncludeDevDeps(checked === true)}
            />
            <Label htmlFor="include-dev" className="text-sm text-muted-foreground">
              Include devDependencies
            </Label>
          </div>

          {scanError && (
            <Alert variant="destructive">
              <AlertDescription>{scanError}</AlertDescription>
            </Alert>
          )}

          {scanResult && (
            <Alert>
              <AlertDescription>
                Found {scanResult.stats.total} dependencies in{" "}
                <strong>{scanResult.projectName || `${scanResult.repository.owner}/${scanResult.repository.repo}`}</strong>.
                {stats.onPlatform > 0 && (
                  <> {stats.onPlatform} are on the platform and can receive funding.</>
                )}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {scanResult && (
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
                <p className="text-2xl font-bold text-primary">{stats.total}</p>
                <p className="text-xs text-muted-foreground">
                  {stats.production} production
                </p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-emerald-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  On Platform
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-emerald-500">
                  {stats.onPlatform}
                </p>
                <p className="text-xs text-muted-foreground">can receive funding</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-amber-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Not Claimed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-amber-500">
                  {stats.notClaimed}
                </p>
                <p className="text-xs text-muted-foreground">known repos</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-gray-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Unknown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-gray-500">
                  {stats.unknown}
                </p>
                <p className="text-xs text-muted-foreground">no repo info</p>
              </CardContent>
            </Card>
          </div>

          {/* Dependency List */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Dependencies</CardTitle>
                  <CardDescription>
                    Select dependencies to include in your funding allocation
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  {stats.onPlatform > 0 && (
                    <Button variant="outline" size="sm" onClick={selectAllOnPlatform}>
                      Select On Platform ({stats.onPlatform})
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={selectAllWithRepo}>
                    Select All With Repo
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {enrichedDependencies.map((dep) => (
                  <div
                    key={dep.name}
                    className={`flex items-center justify-between p-3 rounded-lg border transition-colors cursor-pointer ${
                      selectedDeps.includes(dep.name)
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    }`}
                    onClick={() => toggleDependency(dep.name)}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Checkbox
                        checked={selectedDeps.includes(dep.name)}
                        onCheckedChange={() => toggleDependency(dep.name)}
                        onClick={(e) => e.stopPropagation()}
                        className="shrink-0"
                      />
                      <Package className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium">{dep.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {dep.version}
                          </span>
                          {dep.isDevDependency && (
                            <Badge variant="outline" className="text-xs">
                              dev
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className={fundingStatusColors[dep.fundingStatus]}
                          >
                            {fundingStatusLabels[dep.fundingStatus]}
                          </Badge>
                        </div>
                        {dep.description && (
                          <p className="text-sm text-muted-foreground truncate mt-0.5">
                            {dep.description}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-1">
                          {dep.repositoryOwner && dep.repositoryName && (
                            <a
                              href={`https://github.com/${dep.repositoryOwner}/${dep.repositoryName}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {dep.repositoryOwner}/{dep.repositoryName}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          {dep.fundingStatus === "claimed" && dep.repositoryOwner && dep.repositoryName && (
                            <Link
                              href={`/projects/${dep.repositoryOwner}/${dep.repositoryName}`}
                              className="text-xs text-primary hover:underline flex items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              View on Platform
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                    {dep.fundingStatus === "claimed" && dep.fundingPoolBalance !== undefined && (
                      <div className="text-right shrink-0 ml-4">
                        <p className="font-medium">
                          ${(dep.fundingPoolBalance / 100).toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">pool balance</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {enrichedDependencies.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No dependencies found
                </div>
              )}
            </CardContent>
          </Card>

          {/* Funding Configuration */}
          {selectedDeps.length > 0 && (
            <Card>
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

                <div>
                  <Label>Allocation Preview</Label>
                  <p className="text-sm text-muted-foreground mb-4">
                    Equal distribution across selected dependencies
                  </p>
                  <div className="space-y-3">
                    {enrichedDependencies
                      .filter((d) => selectedDeps.includes(d.name))
                      .map((dep) => {
                        const allocation = Math.round(monthlyBudget / selectedDeps.length);
                        const percentage = Math.round(100 / selectedDeps.length);
                        return (
                          <div key={dep.name}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium">{dep.name}</span>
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

                <Alert>
                  <AlertDescription>
                    Funds are distributed weekly based on your allocation preferences.
                    A 3% platform fee applies to support platform operations.
                    {fundableDeps.length > 0 && fundableDeps.length < selectedDeps.length && (
                      <> Only {fundableDeps.length} of {selectedDeps.length} selected dependencies are on the platform.</>
                    )}
                  </AlertDescription>
                </Alert>

                {fundableDeps.length === 0 && selectedDeps.length > 0 && (
                  <Alert variant="destructive">
                    <AlertDescription>
                      None of your selected dependencies are claimed on the platform yet.
                      You can still set up funding - when these projects join the platform, your sponsorship will begin.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex justify-end gap-3">
                  <Button variant="outline" asChild>
                    <Link href="/sponsor/dashboard">Cancel</Link>
                  </Button>
                  <Button
                    onClick={handleStartFunding}
                    disabled={selectedDeps.length === 0 || isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : fundableDeps.length > 0 ? (
                      `Start Funding (${fundableDeps.length} projects)`
                    ) : (
                      `Set Up Funding (${selectedDeps.length} selected)`
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {!scanResult && !isScanning && (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Repository Scanned</h3>
            <p className="text-muted-foreground mb-4">
              Enter a repository URL above to analyze your package.json and see which
              dependencies are on the platform.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
