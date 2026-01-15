"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Package,
  ExternalLink,
  Link2,
  DollarSign,
  Clock,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import type { NpmPackageMetadata } from "@/lib/npm";

interface PageProps {
  params: Promise<{
    name: string;
  }>;
}

const STATUS_CONFIG = {
  unlinked: {
    label: "Unlinked",
    variant: "secondary" as const,
    icon: AlertCircle,
    color: "text-amber-600",
  },
  pending_verification: {
    label: "Pending Verification",
    variant: "outline" as const,
    icon: Clock,
    color: "text-blue-600",
  },
  verified: {
    label: "Verified",
    variant: "default" as const,
    icon: CheckCircle,
    color: "text-green-600",
  },
};

export default function PackagePage({ params }: PageProps) {
  const { name: encodedName } = use(params);
  const packageName = decodeURIComponent(encodedName);

  const [npmMetadata, setNpmMetadata] = useState<NpmPackageMetadata | null>(null);
  const [npmLoading, setNpmLoading] = useState(true);
  const [npmError, setNpmError] = useState<string | null>(null);

  const packageData = useQuery(api.packages.getByName, {
    name: packageName,
    registry: "npm",
  });

  // Fetch NPM metadata
  useEffect(() => {
    async function fetchNpmData() {
      try {
        const response = await fetch(`/api/packages/${encodeURIComponent(packageName)}`);
        if (response.ok) {
          const data = await response.json();
          setNpmMetadata(data);
        } else {
          const error = await response.json();
          setNpmError(error.error || "Package not found");
        }
      } catch (err) {
        setNpmError("Failed to fetch package metadata");
      } finally {
        setNpmLoading(false);
      }
    }
    fetchNpmData();
  }, [packageName]);

  const isLoading = packageData === undefined || npmLoading;

  if (isLoading) {
    return (
      <div className="container max-w-4xl py-10">
        <Skeleton className="h-10 w-64 mb-4" />
        <Skeleton className="h-6 w-96 mb-8" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    );
  }

  const status = packageData?.linkStatus || "unlinked";
  const statusConfig = STATUS_CONFIG[status];
  const StatusIcon = statusConfig.icon;
  const hasAccumulatedFunds = (packageData?.accumulatedFundsCents || 0) > 0;

  return (
    <div className="container max-w-4xl py-10">
      <div className="mb-8">
        <Button variant="ghost" className="-ml-4 mb-4" asChild>
          <Link href="/packages">← All Packages</Link>
        </Button>

        <div className="flex items-start gap-4">
          <div className="p-3 bg-muted rounded-lg">
            <Package className="h-8 w-8" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold tracking-tight font-mono">
                {packageName}
              </h1>
              <Badge variant={statusConfig.variant}>
                <StatusIcon className={`h-3 w-3 mr-1 ${statusConfig.color}`} />
                {statusConfig.label}
              </Badge>
              {npmMetadata?.version && (
                <Badge variant="outline">v{npmMetadata.version}</Badge>
              )}
            </div>
            {npmMetadata?.description && (
              <p className="text-muted-foreground mt-2">
                {npmMetadata.description}
              </p>
            )}
            <div className="flex gap-3 mt-4">
              <Button asChild>
                <a
                  href={`https://www.npmjs.com/package/${packageName}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View on NPM
                </a>
              </Button>
              {status === "verified" && packageData?.projectId && (
                <Button variant="outline" asChild>
                  <Link href={`/projects/TODO`}>
                    <Link2 className="h-4 w-4 mr-2" />
                    View Project
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Funding Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Funding Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {status === "verified" && packageData?.projectId ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  This package is linked to a verified project. All funding goes
                  directly to the project pool.
                </p>
                <Button className="w-full">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Fund This Package
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {hasAccumulatedFunds && (
                  <div className="bg-amber-50 dark:bg-amber-950/30 p-4 rounded-lg">
                    <p className="font-medium text-amber-700 dark:text-amber-400">
                      ${((packageData?.accumulatedFundsCents || 0) / 100).toFixed(2)} accumulated
                    </p>
                    <p className="text-sm text-amber-600 dark:text-amber-500 mt-1">
                      Funds will transfer to the project pool when this package is linked.
                    </p>
                  </div>
                )}
                <p className="text-sm text-muted-foreground">
                  This package is not yet linked to a project. Funding is still
                  possible - funds will be held until a project claims this package.
                </p>
                <Button className="w-full">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Fund This Package
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Link Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link2 className="h-5 w-5" />
              Link Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {status === "verified" ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-medium">Linked & Verified</span>
                </div>
                {packageData?.linkedAt && (
                  <p className="text-sm text-muted-foreground">
                    Verified on {new Date(packageData.linkedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Unclaimed Package</AlertTitle>
                  <AlertDescription>
                    This package has not been linked to a project yet. If you
                    maintain this package, you can link it to your project.
                  </AlertDescription>
                </Alert>
                {npmMetadata?.repository && (
                  <div className="text-sm">
                    <p className="font-medium">Detected Repository:</p>
                    <p className="text-muted-foreground font-mono">
                      {typeof npmMetadata.repository === "string"
                        ? npmMetadata.repository
                        : npmMetadata.repository.url}
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Package Details */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Package Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Registry</p>
              <p>NPM</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Version</p>
              <p>{npmMetadata?.version || "Unknown"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">License</p>
              <p>{npmMetadata?.license || "Unknown"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Homepage</p>
              {npmMetadata?.homepage ? (
                <a
                  href={npmMetadata.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {npmMetadata.homepage}
                </a>
              ) : (
                <p>None</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Unclaimed Fund Milestones (for unlinked packages) */}
      {status === "unlinked" && hasAccumulatedFunds && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Fund Timeline
            </CardTitle>
            <CardDescription>
              Unclaimed funds follow a timeline for redistribution
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span>90 days: Reminder sent to potential claimants</span>
                <Badge variant="outline">Pending</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>180 days: Eligible for redirect to parent project</span>
                <Badge variant="outline">Pending</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>365 days: Funds refunded or donated to OSS fund</span>
                <Badge variant="outline">Pending</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {npmError && (
        <Alert variant="destructive" className="mt-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{npmError}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
