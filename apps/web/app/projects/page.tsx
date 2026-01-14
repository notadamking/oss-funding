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

export default function ProjectsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const projects = useQuery(api.projects.listClaimed, { limit: 50 });

  const filteredProjects = projects?.filter((project) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      project.name.toLowerCase().includes(query) ||
      project.repoOwner.toLowerCase().includes(query) ||
      project.repoName.toLowerCase().includes(query) ||
      project.description?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="container py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground mt-2">
            Discover and support open source projects
          </p>
        </div>
        <Button asChild>
          <Link href="/projects/claim">Claim a Project</Link>
        </Button>
      </div>

      <div className="mb-6">
        <Input
          placeholder="Search projects..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-md"
        />
      </div>

      {projects === undefined ? (
        <div className="text-center text-muted-foreground py-10">
          Loading projects...
        </div>
      ) : filteredProjects?.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-muted-foreground mb-4">
              {searchQuery
                ? "No projects match your search"
                : "No claimed projects yet"}
            </p>
            <Button asChild>
              <Link href="/projects/claim">Be the first to claim a project</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects?.map((project) => (
            <Link
              key={project._id}
              href={`/projects/${project.repoOwner}/${project.repoName}`}
            >
              <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer">
                <CardHeader className="pb-2">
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
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base truncate">
                        {project.repoOwner}/{project.repoName}
                      </CardTitle>
                      <CardDescription className="line-clamp-2 mt-1">
                        {project.description ?? "No description"}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      variant={
                        project.status === "claimed" ? "default" : "secondary"
                      }
                    >
                      {project.status}
                    </Badge>
                    <Badge variant="outline">{project.planType}</Badge>
                    {project.isFork && (
                      <Badge variant="secondary">Fork</Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
