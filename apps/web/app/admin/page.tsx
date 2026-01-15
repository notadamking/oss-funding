"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Mock stats - will be fetched from Convex
const MOCK_STATS = {
  totalProjects: 156,
  claimedProjects: 89,
  activeSponsors: 342,
  totalFunding: 4523400, // cents
  activeBounties: 67,
  pendingPayouts: 12,
  monthlyGrowth: 12.5,
  platformFees: 135702, // cents
};

const RECENT_ACTIVITY = [
  {
    id: "1",
    type: "project_claimed",
    description: "vercel/next.js was claimed",
    timestamp: Date.now() - 2 * 60 * 60 * 1000,
  },
  {
    id: "2",
    type: "sponsorship",
    description: "New $100/mo sponsorship for facebook/react",
    timestamp: Date.now() - 4 * 60 * 60 * 1000,
  },
  {
    id: "3",
    type: "bounty_paid",
    description: "Bounty of $250 paid for issue #432",
    timestamp: Date.now() - 8 * 60 * 60 * 1000,
  },
  {
    id: "4",
    type: "user_registered",
    description: "15 new users registered today",
    timestamp: Date.now() - 12 * 60 * 60 * 1000,
  },
  {
    id: "5",
    type: "payout",
    description: "Weekly payouts processed: $12,450",
    timestamp: Date.now() - 24 * 60 * 60 * 1000,
  },
];

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Platform overview and key metrics
        </p>
      </div>

      {/* Key Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Funding
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatCurrency(MOCK_STATS.totalFunding)}
            </p>
            <p className="text-xs text-green-600 mt-1">
              +{MOCK_STATS.monthlyGrowth}% this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Projects
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{MOCK_STATS.totalProjects}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {MOCK_STATS.claimedProjects} claimed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Sponsors
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{MOCK_STATS.activeSponsors}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Contributing monthly
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Platform Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatCurrency(MOCK_STATS.platformFees)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              From 3% coordination fee
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Open Bounties
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{MOCK_STATS.activeBounties}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Payouts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{MOCK_STATS.pendingPayouts}</p>
            <Badge variant="secondary" className="mt-1">
              In 7-day hold
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Unclaimed Projects
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {MOCK_STATS.totalProjects - MOCK_STATS.claimedProjects}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting maintainer
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest platform events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {RECENT_ACTIVITY.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div className="flex items-center gap-3">
                  <Badge
                    variant={
                      activity.type === "sponsorship"
                        ? "default"
                        : activity.type === "bounty_paid"
                        ? "secondary"
                        : "outline"
                    }
                    className="text-xs"
                  >
                    {activity.type.replace("_", " ")}
                  </Badge>
                  <span className="text-sm">{activity.description}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {formatTimeAgo(activity.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
