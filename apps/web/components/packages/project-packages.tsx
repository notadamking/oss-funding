"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Package,
  Link2,
  ExternalLink,
  Loader2,
  RefreshCw,
  Check,
  DollarSign,
} from "lucide-react";

interface DiscoveredPackage {
  name: string;
  version: string;
  description?: string;
  repositoryUrl?: string;
  directory?: string;
  verified: boolean;
  verificationDetails?: {
    repoMatches: boolean;
    directoryMatches: boolean;
  };
}

interface ProjectPackagesProps {
  projectId: Id<"projects">;
  repoOwner: string;
  repoName: string;
  isOwner: boolean;
}

export function ProjectPackages({
  projectId,
  repoOwner,
  repoName,
  isOwner,
}: ProjectPackagesProps) {
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [discoveredPackages, setDiscoveredPackages] = useState<DiscoveredPackage[]>([]);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);
  const [linkingPackage, setLinkingPackage] = useState<string | null>(null);
  const hasDiscovered = useRef(false);

  // Get linked packages for this project
  const linkedPackages = useQuery(api.packages.listByProject, { projectId });

  // Mutations
  const upsertPackage = useMutation(api.packages.upsert);
  const linkPackage = useMutation(api.packages.linkToProject);

  // Discover packages from package.json
  const discoverPackages = useCallback(async () => {
    setIsDiscovering(true);
    setDiscoveryError(null);

    try {
      const response = await fetch(
        `/api/packages/discover?owner=${encodeURIComponent(repoOwner)}&repo=${encodeURIComponent(repoName)}`
      );
      const data = await response.json();

      if (data.error) {
        setDiscoveryError(data.error);
        setDiscoveredPackages([]);
        return;
      }

      setDiscoveredPackages(data.packages || []);
    } catch (err) {
      setDiscoveryError(err instanceof Error ? err.message : "Failed to discover packages");
      setDiscoveredPackages([]);
    } finally {
      setIsDiscovering(false);
    }
  }, [repoOwner, repoName]);

  // Auto-discover on mount if owner (only once)
  useEffect(() => {
    if (isOwner && linkedPackages !== undefined && !hasDiscovered.current) {
      hasDiscovered.current = true;
      discoverPackages();
    }
  }, [isOwner, linkedPackages, discoverPackages]);

  // Filter out linked packages from discovered list
  const linkedNames = new Set(linkedPackages?.map((p) => p.name) || []);
  const unlinkedPackages = discoveredPackages.filter(
    (p) => !linkedNames.has(p.name)
  );

  const handleLinkPackage = async (pkg: DiscoveredPackage) => {
    if (!isOwner) return;

    setLinkingPackage(pkg.name);
    try {
      // First, upsert the package record
      const packageId = await upsertPackage({
        name: pkg.name,
        registry: "npm",
        version: pkg.version,
        repositoryUrl: pkg.repositoryUrl,
        repositoryDirectory: pkg.directory,
        description: pkg.description,
      });

      // Then link it to the project
      await linkPackage({
        packageId: packageId as Id<"packages">,
        projectId,
      });

      // Package will be automatically filtered out via linkedPackages update
    } catch (err) {
      console.error("Failed to link package:", err);
      alert("Failed to link package. Please try again.");
    } finally {
      setLinkingPackage(null);
    }
  };

  const linkedCount = linkedPackages?.length ?? 0;
  const recommendedCount = unlinkedPackages.filter((p) => p.verified).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Packages</h2>
          <p className="text-sm text-muted-foreground">
            NPM packages linked to this project
          </p>
        </div>
        {isOwner && (
          <Button
            variant="outline"
            size="sm"
            onClick={discoverPackages}
            disabled={isDiscovering}
          >
            {isDiscovering ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Discovering...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Discover Packages
              </>
            )}
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Linked Packages
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{linkedCount}</p>
          </CardContent>
        </Card>
        {isOwner && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Recommended to Link
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-amber-600">{recommendedCount}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Linked Packages */}
      <Card>
        <CardHeader>
          <CardTitle>Linked Packages</CardTitle>
          <CardDescription>
            Packages verified to belong to this project. Funding for these packages is attributed to the project.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {linkedPackages === undefined ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : linkedPackages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No packages linked yet.</p>
              {isOwner && (
                <p className="text-sm mt-2">
                  Click &quot;Discover Packages&quot; to find packages from your package.json.
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {linkedPackages.map((pkg) => (
                <div
                  key={pkg._id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Package className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium">{pkg.name}</span>
                        {pkg.version && (
                          <span className="text-xs text-muted-foreground">
                            v{pkg.version}
                          </span>
                        )}
                        <Badge variant="default" className="bg-emerald-500">
                          <Check className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      </div>
                      {pkg.description && (
                        <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
                          {pkg.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" asChild>
                      <a
                        href={`https://www.npmjs.com/package/${pkg.name}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/packages/${pkg.name}`}>View</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recommended Packages (Owner Only) */}
      {isOwner && (
        <Card>
          <CardHeader>
            <CardTitle>Recommended Packages</CardTitle>
            <CardDescription>
              Packages discovered from your repository that can be linked to this project.
              Packages with matching repository metadata are automatically verified.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {discoveryError && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{discoveryError}</AlertDescription>
              </Alert>
            )}

            {isDiscovering ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : unlinkedPackages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Check className="h-12 w-12 mx-auto mb-4 text-emerald-500" />
                <p>All discovered packages are linked!</p>
                <p className="text-sm mt-2">
                  Click &quot;Discover Packages&quot; to scan for new packages.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {unlinkedPackages.map((pkg) => (
                  <div
                    key={pkg.name}
                    className={`flex items-center justify-between p-3 border rounded-lg ${
                      pkg.verified ? "border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Package className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-medium">{pkg.name}</span>
                          {pkg.version && (
                            <span className="text-xs text-muted-foreground">
                              v{pkg.version}
                            </span>
                          )}
                          {pkg.verified && (
                            <Badge variant="outline" className="border-emerald-500 text-emerald-600">
                              Repo Verified
                            </Badge>
                          )}
                          {pkg.directory && (
                            <Badge variant="outline" className="text-xs">
                              {pkg.directory}
                            </Badge>
                          )}
                        </div>
                        {pkg.description && (
                          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
                            {pkg.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" asChild>
                        <a
                          href={`https://www.npmjs.com/package/${pkg.name}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleLinkPackage(pkg)}
                        disabled={linkingPackage === pkg.name}
                      >
                        {linkingPackage === pkg.name ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Link2 className="h-4 w-4 mr-1" />
                            Link
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Info for non-owners */}
      {!isOwner && linkedPackages && linkedPackages.length > 0 && (
        <Alert>
          <AlertDescription>
            Packages linked to this project receive funding through the project&apos;s fund pool.
            Sponsors can fund specific packages, and the funds are attributed to this project.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
