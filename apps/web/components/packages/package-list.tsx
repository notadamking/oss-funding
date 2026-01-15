"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { PackageCard } from "./package-card";
import { Skeleton } from "@/components/ui/skeleton";

interface PackageListProps {
  projectId?: Id<"projects">;
  status?: "unlinked" | "pending_verification" | "verified";
  onLinkPackage?: (packageId: Id<"packages">) => void;
  onFundPackage?: (packageId: Id<"packages">) => void;
  emptyMessage?: string;
}

export function PackageList({
  projectId,
  status,
  onLinkPackage,
  onFundPackage,
  emptyMessage = "No packages found.",
}: PackageListProps) {
  const packagesByProject = useQuery(
    api.packages.listByProject,
    projectId ? { projectId } : "skip"
  );

  const packagesByStatus = useQuery(
    api.packages.listByStatus,
    status && !projectId ? { status } : "skip"
  );

  const packages = projectId ? packagesByProject : packagesByStatus;

  if (packages === undefined) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-48 w-full" />
        ))}
      </div>
    );
  }

  if (packages.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {packages.map((pkg) => (
        <PackageCard
          key={pkg._id}
          packageData={{
            ...pkg,
            linkedProject: null, // Would need to fetch separately
          }}
          onLink={
            onLinkPackage && pkg.linkStatus === "unlinked"
              ? () => onLinkPackage(pkg._id)
              : undefined
          }
          onFund={onFundPackage ? () => onFundPackage(pkg._id) : undefined}
        />
      ))}
    </div>
  );
}
