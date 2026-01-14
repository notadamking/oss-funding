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

export default function MyProjectsPage() {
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
          <h1 className="text-3xl font-bold tracking-tight">My Projects</h1>
          <p className="text-muted-foreground mt-2">
            Manage your claimed open source projects
          </p>
        </div>

        <Alert>
          <AlertDescription>
            Please sign in to view and manage your projects.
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

  // TODO: Fetch user's projects from Convex once auth is fully configured
  const projects: Array<{
    _id: string;
    repoOwner: string;
    repoName: string;
    description?: string;
    status: string;
    planType: string;
    maintainerRole: string;
  }> = [];

  return (
    <div className="container py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Projects</h1>
          <p className="text-muted-foreground mt-2">
            Manage your claimed open source projects
          </p>
        </div>
        <Button asChild>
          <Link href="/projects/claim">Claim New Project</Link>
        </Button>
      </div>

      {projects.length === 0 ? (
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
                  d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium mb-2">No projects yet</h3>
            <p className="text-muted-foreground mb-4">
              Claim your first open source project to start receiving funding
            </p>
            <Button asChild>
              <Link href="/projects/claim">Claim a Project</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <Link
              key={project._id}
              href={`/projects/${project.repoOwner}/${project.repoName}`}
            >
              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage
                          src={`https://github.com/${project.repoOwner}.png`}
                          alt={project.repoOwner}
                        />
                        <AvatarFallback>
                          {project.repoOwner.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-base">
                          {project.repoOwner}/{project.repoName}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {project.description ?? "No description"}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Badge
                        variant={
                          project.status === "claimed" ? "default" : "secondary"
                        }
                      >
                        {project.status}
                      </Badge>
                      <Badge variant="outline">{project.planType}</Badge>
                      <Badge variant="secondary">{project.maintainerRole}</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Pool Balance</p>
                      <p className="font-medium">$0.00</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">This Month</p>
                      <p className="font-medium">$0.00</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Sponsors</p>
                      <p className="font-medium">0</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Pending Payouts</p>
                      <p className="font-medium">$0.00</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-4">
          <Button variant="outline" asChild>
            <Link href="/projects/claim">Claim New Project</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/projects">Browse All Projects</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
