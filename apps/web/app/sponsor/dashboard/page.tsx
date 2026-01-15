"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/use-auth";

export default function SponsorDashboardPage() {
  const { isAuthenticated, isLoading } = useAuth();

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
            Sponsor Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Track your contributions and supported projects
          </p>
        </div>

        <Alert>
          <AlertDescription>
            Please sign in to view your sponsor dashboard.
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

  // TODO: Fetch sponsor data from Convex once auth is configured
  const stats = {
    totalContributed: 0,
    oneTimeTotal: 0,
    recurringMonthly: 0,
    activeSponsorships: 0,
    projectsSupported: 0,
    pendingPayouts: 0,
  };

  const sponsorships: Array<{
    _id: string;
    projectName: string;
    projectOwner: string;
    amountCents: number;
    type: "one_time" | "recurring";
    status: string;
    startedAt: number;
    nextBillingDate?: number;
  }> = [];

  const recentActivity: Array<{
    _id: string;
    type: string;
    description: string;
    amountCents: number;
    createdAt: number;
  }> = [];

  return (
    <div className="container py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Sponsor Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Track your contributions and supported projects
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <Link href="/sponsor/settings">Settings</Link>
          </Button>
          <Button asChild>
            <Link href="/projects">Find Projects</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Contributed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              ${(stats.totalContributed / 100).toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Monthly Recurring
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              ${(stats.recurringMonthly / 100).toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.activeSponsorships} active subscription
              {stats.activeSponsorships !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              One-time Contributions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              ${(stats.oneTimeTotal / 100).toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.projectsSupported} project
              {stats.projectsSupported !== 1 ? "s" : ""} supported
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Impact Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">-</p>
            <p className="text-xs text-muted-foreground mt-1">Coming soon</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Active Sponsorships</CardTitle>
            <CardDescription>
              Projects you&apos;re currently supporting
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sponsorships.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-muted-foreground mb-3">
                  You haven&apos;t sponsored any projects yet
                </p>
                <Button asChild>
                  <Link href="/projects">Browse Projects</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {sponsorships.map((sponsorship) => (
                  <Link
                    key={sponsorship._id}
                    href={`/projects/${sponsorship.projectOwner}/${sponsorship.projectName}`}
                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage
                          src={`https://github.com/${sponsorship.projectOwner}.png`}
                          alt={sponsorship.projectOwner}
                        />
                        <AvatarFallback>
                          {sponsorship.projectOwner.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">
                          {sponsorship.projectOwner}/{sponsorship.projectName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {sponsorship.type === "recurring" && sponsorship.nextBillingDate ? (
                            <>Next billing: {new Date(sponsorship.nextBillingDate).toLocaleDateString()}</>
                          ) : (
                            <>Since {new Date(sponsorship.startedAt).toLocaleDateString()}</>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        ${(sponsorship.amountCents / 100).toFixed(2)}
                        {sponsorship.type === "recurring" && (
                          <span className="text-muted-foreground font-normal">/mo</span>
                        )}
                      </p>
                      <Badge
                        variant={
                          sponsorship.type === "recurring"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {sponsorship.type === "recurring" ? "Monthly" : "One-time"}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your contribution history</CardDescription>
          </CardHeader>
          <CardContent>
            {recentActivity.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-muted-foreground">
                  No activity yet. Start by sponsoring a project!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentActivity.map((activity) => (
                  <div
                    key={activity._id}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {activity.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(activity.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="font-medium text-green-600">
                      ${(activity.amountCents / 100).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-4">
          <Button variant="outline" asChild>
            <Link href="/projects">Find Projects to Sponsor</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/bounties">Browse Bounties</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/sponsor/settings">Manage Settings</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
