"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Bounty {
  _id: string;
  targetType: "issue" | "pull_request";
  targetNumber: number;
  targetTitle: string;
  targetUrl: string;
  amountCents: number;
  currency: string;
  status: string;
  description?: string;
  expiresAt?: number;
  createdAt: number;
}

interface BountyListProps {
  bounties: Bounty[] | undefined;
  isLoading?: boolean;
  emptyMessage?: string;
}

const STATUS_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  open: "default",
  claimed: "secondary",
  paid: "outline",
  expired: "destructive",
  cancelled: "destructive",
};

function formatCurrency(cents: number, currency: string): string {
  const amount = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount);
}

function formatTimeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor(diff / (1000 * 60));

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return "Just now";
}

export function BountyList({
  bounties,
  isLoading,
  emptyMessage = "No bounties yet",
}: BountyListProps) {
  if (isLoading) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        Loading bounties...
      </div>
    );
  }

  if (!bounties || bounties.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {bounties.map((bounty) => (
        <div
          key={bounty._id}
          className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="text-xs">
                {bounty.targetType === "issue" ? "Issue" : "PR"} #
                {bounty.targetNumber}
              </Badge>
              <Badge variant={STATUS_VARIANTS[bounty.status] ?? "secondary"}>
                {bounty.status}
              </Badge>
            </div>
            <a
              href={bounty.targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium hover:underline line-clamp-1"
            >
              {bounty.targetTitle}
            </a>
            <p className="text-xs text-muted-foreground mt-1">
              Created {formatTimeAgo(bounty.createdAt)}
              {bounty.expiresAt && (
                <>
                  {" "}
                  · Expires {new Date(bounty.expiresAt).toLocaleDateString()}
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3 ml-4">
            <p className="text-lg font-bold text-green-600">
              {formatCurrency(bounty.amountCents, bounty.currency)}
            </p>
            <Button size="sm" variant="outline" asChild>
              <a
                href={bounty.targetUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                View
              </a>
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function BountyStats({
  bounties,
}: {
  bounties: Bounty[] | undefined;
}) {
  if (!bounties) return null;

  const openBounties = bounties.filter((b) => b.status === "open");
  const totalValue = openBounties.reduce((sum, b) => sum + b.amountCents, 0);
  const paidBounties = bounties.filter((b) => b.status === "paid");
  const totalPaid = paidBounties.reduce((sum, b) => sum + b.amountCents, 0);

  return (
    <div className="grid grid-cols-3 gap-4 text-sm">
      <div>
        <p className="text-muted-foreground">Open Bounties</p>
        <p className="text-lg font-bold">{openBounties.length}</p>
      </div>
      <div>
        <p className="text-muted-foreground">Total Value</p>
        <p className="text-lg font-bold text-green-600">
          {formatCurrency(totalValue, "USD")}
        </p>
      </div>
      <div>
        <p className="text-muted-foreground">Total Paid</p>
        <p className="text-lg font-bold">{formatCurrency(totalPaid, "USD")}</p>
      </div>
    </div>
  );
}
