"use client";

import { use } from "react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface PageProps {
  params: Promise<{
    owner: string;
    repo: string;
  }>;
}

export default function ProjectDetailPage({ params }: PageProps) {
  const { owner, repo } = use(params);
  const project = useQuery(api.projects.getByRepo, {
    provider: "github",
    repoOwner: owner,
    repoName: repo,
  });

  if (project === undefined) {
    return (
      <div className="container py-10">
        <div className="text-center text-muted-foreground">
          Loading project...
        </div>
      </div>
    );
  }

  if (project === null) {
    return (
      <div className="container max-w-2xl py-10">
        <Alert>
          <AlertDescription>
            This project has not been claimed yet.{" "}
            <Link href="/projects/claim" className="underline">
              Claim it now
            </Link>{" "}
            if you are a maintainer.
          </AlertDescription>
        </Alert>
        <div className="mt-6">
          <h1 className="text-2xl font-bold">
            {owner}/{repo}
          </h1>
          <p className="text-muted-foreground mt-2">
            This project is not yet registered on the platform.
          </p>
          <div className="flex gap-3 mt-4">
            <Button asChild>
              <Link
                href={`/projects/claim?url=${encodeURIComponent(
                  `${owner}/${repo}`
                )}`}
              >
                Claim This Project
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <a
                href={`https://github.com/${owner}/${repo}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                View on GitHub
              </a>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="mb-8">
        <Button variant="ghost" className="-ml-4 mb-4" asChild>
          <Link href="/projects">← All Projects</Link>
        </Button>

        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage
              src={`https://github.com/${owner}.png`}
              alt={owner}
            />
            <AvatarFallback>{owner.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">
                {owner}/{repo}
              </h1>
              <Badge
                variant={project.status === "claimed" ? "default" : "secondary"}
              >
                {project.status}
              </Badge>
              <Badge variant="outline">{project.planType} plan</Badge>
            </div>
            <p className="text-muted-foreground mt-2">
              {project.description ?? "No description available"}
            </p>
            <div className="flex gap-3 mt-4">
              <Button asChild>
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Repository
                </a>
              </Button>
              <Button variant="outline">Sponsor This Project</Button>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="funding">Funding</TabsTrigger>
          <TabsTrigger value="maintainers">Maintainers</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold capitalize">{project.status}</p>
                {project.claimedAt && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Claimed {new Date(project.claimedAt).toLocaleDateString()}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Plan Type
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold capitalize">
                  {project.planType}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {project.planType === "paid"
                    ? "Automated allocations enabled"
                    : "Manual payouts only"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Platform Fee
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {project.platformFeeOptIn ? "3%" : "0%"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {project.platformFeeOptIn
                    ? "Contributing to platform"
                    : "Not opted in"}
                </p>
              </CardContent>
            </Card>
          </div>

          {project.isFork && (
            <Alert>
              <AlertDescription>
                This is a fork of another repository. Forks are treated as
                independent projects with their own funding pools.
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Project Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Provider
                  </p>
                  <p className="capitalize">{project.provider}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Repository ID
                  </p>
                  <p className="font-mono text-sm">{project.repoId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Created On Platform
                  </p>
                  <p>{new Date(project.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Last Updated
                  </p>
                  <p>{new Date(project.updatedAt).toLocaleDateString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funding" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pool Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">$0.00</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Available for payout
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Received
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">$0.00</p>
                <p className="text-xs text-muted-foreground mt-1">
                  All-time contributions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Paid Out
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">$0.00</p>
                <p className="text-xs text-muted-foreground mt-1">
                  To maintainers
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                Funding activity for this project
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center py-6">
                No transactions yet
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sponsors</CardTitle>
              <CardDescription>
                People and organizations supporting this project
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center py-6">
                No sponsors yet.{" "}
                <Button variant="link" className="p-0 h-auto">
                  Be the first!
                </Button>
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintainers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Maintainers</CardTitle>
              <CardDescription>
                People responsible for this project
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center py-6">
                Maintainer information will be displayed here
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
