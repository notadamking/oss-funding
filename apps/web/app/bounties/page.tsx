"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type SortOption = "newest" | "highest" | "expiring";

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

export default function BountiesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const bounties = useQuery(api.bounties.listOpen, { limit: 50 });

  const filteredBounties = bounties
    ?.filter((bounty) => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      return (
        bounty.targetTitle.toLowerCase().includes(query) ||
        bounty.project?.repoOwner.toLowerCase().includes(query) ||
        bounty.project?.repoName.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "highest":
          return b.amountCents - a.amountCents;
        case "expiring":
          if (!a.expiresAt) return 1;
          if (!b.expiresAt) return -1;
          return a.expiresAt - b.expiresAt;
        case "newest":
        default:
          return b.createdAt - a.createdAt;
      }
    });

  return (
    <div className="container py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bounties</h1>
          <p className="text-muted-foreground mt-2">
            Earn rewards by contributing to open source projects
          </p>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <Input
          placeholder="Search bounties..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-md"
        />
        <div className="flex gap-2">
          <Button
            variant={sortBy === "newest" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("newest")}
          >
            Newest
          </Button>
          <Button
            variant={sortBy === "highest" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("highest")}
          >
            Highest Value
          </Button>
          <Button
            variant={sortBy === "expiring" ? "default" : "outline"}
            size="sm"
            onClick={() => setSortBy("expiring")}
          >
            Expiring Soon
          </Button>
        </div>
      </div>

      {bounties === undefined ? (
        <div className="text-center text-muted-foreground py-10">
          Loading bounties...
        </div>
      ) : filteredBounties?.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <div className="mb-4">
              <svg
                className="mx-auto h-12 w-12 text-muted-foreground"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium mb-2">No open bounties</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery
                ? "No bounties match your search"
                : "Check back later for new bounties"}
            </p>
            <Button asChild>
              <Link href="/projects">Browse Projects</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredBounties?.map((bounty) => (
            <Card key={bounty._id} className="hover:border-primary/50 transition-colors">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    {bounty.project && (
                      <Avatar className="h-10 w-10">
                        <AvatarImage
                          src={`https://github.com/${bounty.project.repoOwner}.png`}
                          alt={bounty.project.repoOwner}
                        />
                        <AvatarFallback>
                          {bounty.project.repoOwner.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div>
                      <CardTitle className="text-base">
                        <a
                          href={bounty.targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline"
                        >
                          {bounty.targetTitle}
                        </a>
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        {bounty.project && (
                          <Link
                            href={`/projects/${bounty.project.repoOwner}/${bounty.project.repoName}`}
                            className="hover:underline"
                          >
                            {bounty.project.repoOwner}/{bounty.project.repoName}
                          </Link>
                        )}
                        <span>•</span>
                        <span>
                          {bounty.targetType === "issue" ? "Issue" : "PR"} #
                          {bounty.targetNumber}
                        </span>
                        <span>•</span>
                        <span>{formatTimeAgo(bounty.createdAt)}</span>
                      </CardDescription>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-green-600">
                      {formatCurrency(bounty.amountCents, bounty.currency)}
                    </p>
                    <Badge variant={STATUS_VARIANTS[bounty.status] ?? "secondary"}>
                      {bounty.status}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              {bounty.description && (
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground">
                    {bounty.description}
                  </p>
                </CardContent>
              )}
              <CardContent className="pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <Badge variant="outline">
                      {bounty.targetType === "issue" ? "Issue" : "Pull Request"}
                    </Badge>
                    {bounty.expiresAt && (
                      <span>
                        Expires:{" "}
                        {new Date(bounty.expiresAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <Button size="sm" asChild>
                    <a
                      href={bounty.targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View on GitHub
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>How Bounties Work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold mb-2">1</div>
              <h3 className="font-medium mb-1">Find a Bounty</h3>
              <p className="text-sm text-muted-foreground">
                Browse open bounties on issues and pull requests you can work on
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold mb-2">2</div>
              <h3 className="font-medium mb-1">Submit Your Work</h3>
              <p className="text-sm text-muted-foreground">
                For issues, open a PR that closes the issue. For PRs, get your
                review merged.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="text-2xl font-bold mb-2">3</div>
              <h3 className="font-medium mb-1">Get Paid</h3>
              <p className="text-sm text-muted-foreground">
                Once your contribution is merged, claim the bounty and receive
                payment
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
