"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Package, ExternalLink, Link2, DollarSign } from "lucide-react";

interface PackageCardProps {
  packageData: {
    _id: string;
    name: string;
    registry: string;
    version?: string;
    description?: string;
    linkStatus: "unlinked" | "pending_verification" | "verified";
    accumulatedFundsCents: number;
    linkedProject?: {
      repoOwner: string;
      repoName: string;
    } | null;
  };
  onLink?: () => void;
  onFund?: () => void;
  showActions?: boolean;
}

const STATUS_BADGES = {
  unlinked: { label: "Unlinked", variant: "secondary" as const },
  pending_verification: { label: "Pending", variant: "outline" as const },
  verified: { label: "Verified", variant: "default" as const },
};

export function PackageCard({
  packageData,
  onLink,
  onFund,
  showActions = true,
}: PackageCardProps) {
  const status = STATUS_BADGES[packageData.linkStatus];
  const hasAccumulatedFunds = packageData.accumulatedFundsCents > 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg font-mono">
              {packageData.name}
            </CardTitle>
          </div>
          <Badge variant={status.variant}>{status.label}</Badge>
        </div>
        {packageData.version && (
          <CardDescription>v{packageData.version}</CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {packageData.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {packageData.description}
          </p>
        )}

        {packageData.linkStatus === "verified" && packageData.linkedProject && (
          <div className="flex items-center gap-2 text-sm">
            <Link2 className="h-4 w-4 text-green-600" />
            <span>
              Linked to{" "}
              <a
                href={`/projects/${packageData.linkedProject.repoOwner}/${packageData.linkedProject.repoName}`}
                className="font-medium hover:underline"
              >
                {packageData.linkedProject.repoOwner}/{packageData.linkedProject.repoName}
              </a>
            </span>
          </div>
        )}

        {hasAccumulatedFunds && packageData.linkStatus === "unlinked" && (
          <div className="flex items-center gap-2 text-sm bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 px-3 py-2 rounded-md">
            <DollarSign className="h-4 w-4" />
            <span>
              ${(packageData.accumulatedFundsCents / 100).toFixed(2)} awaiting project claim
            </span>
          </div>
        )}

        {showActions && (
          <div className="flex gap-2 pt-2">
            {packageData.linkStatus === "unlinked" && onLink && (
              <Button size="sm" onClick={onLink}>
                <Link2 className="h-4 w-4 mr-1" />
                Link to Project
              </Button>
            )}
            {onFund && (
              <Button size="sm" variant="outline" onClick={onFund}>
                <DollarSign className="h-4 w-4 mr-1" />
                Fund
              </Button>
            )}
            <Button size="sm" variant="ghost" asChild>
              <a
                href={`https://www.npmjs.com/package/${packageData.name}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-4 w-4 mr-1" />
                NPM
              </a>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
