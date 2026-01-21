"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { TierCard } from "./TierCard";
import { Skeleton } from "@/components/ui/skeleton";

interface TierListProps {
  projectId: Id<"projects">;
  currentTierId?: Id<"sponsorshipTiers">;
  onSelectTier?: (tierId: Id<"sponsorshipTiers">) => void;
  showSelectButton?: boolean;
  isOwnerView?: boolean;
  onEditTier?: (tierId: Id<"sponsorshipTiers">) => void;
  onDeleteTier?: (tierId: Id<"sponsorshipTiers">) => void;
}

export function TierList({
  projectId,
  currentTierId,
  onSelectTier,
  showSelectButton = true,
  isOwnerView = false,
  onEditTier,
  onDeleteTier,
}: TierListProps) {
  const tiers = useQuery(api.tiers.listByProject, { projectId });

  if (tiers === undefined) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-64 w-full" />
        ))}
      </div>
    );
  }

  if (tiers.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No sponsorship tiers configured yet.</p>
        {isOwnerView && (
          <p className="text-sm mt-2">
            Add tiers to let sponsors choose their support level.
          </p>
        )}
      </div>
    );
  }

  // Sort by cost ascending
  const sortedTiers = [...tiers].sort((a, b) => a.monthlyCostCents - b.monthlyCostCents);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {sortedTiers.map((tier) => (
        <TierCard
          key={tier._id}
          tier={tier}
          isCurrentTier={currentTierId === tier._id}
          onSelect={() => onSelectTier?.(tier._id)}
          showSelectButton={showSelectButton}
          isOwnerView={isOwnerView}
          onEdit={() => onEditTier?.(tier._id)}
          onDelete={() => onDeleteTier?.(tier._id)}
        />
      ))}
    </div>
  );
}
