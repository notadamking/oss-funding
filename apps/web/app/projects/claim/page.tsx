"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { ParsedRepo, RepoMetadata } from "@/lib/repo";

interface RepoData {
  repo: ParsedRepo;
  metadata: RepoMetadata;
}

export default function ClaimProjectPage() {
  const router = useRouter();
  const [repoUrl, setRepoUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [repoData, setRepoData] = useState<RepoData | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRepoData(null);
    setIsLoading(true);

    try {
      const response = await fetch(
        `/api/repo?url=${encodeURIComponent(repoUrl)}`
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Failed to fetch repository");
        return;
      }

      setRepoData(data);
    } catch (err) {
      setError("Failed to fetch repository. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueToClaim = () => {
    if (repoData) {
      const params = new URLSearchParams({
        provider: repoData.repo.provider,
        owner: repoData.repo.owner,
        name: repoData.repo.name,
      });
      router.push(`/projects/claim/verify?${params.toString()}`);
    }
  };

  return (
    <div className="container max-w-2xl py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Claim a Project</h1>
        <p className="text-muted-foreground mt-2">
          Claim your open source project to receive funding from sponsors.
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Find Your Repository</CardTitle>
          <CardDescription>
            Enter a GitHub or GitLab repository URL to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="repo-url">Repository URL</Label>
              <Input
                id="repo-url"
                placeholder="https://github.com/owner/repo or owner/repo"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground">
                Supports GitHub and GitLab URLs, or shorthand format (owner/repo
                for GitHub)
              </p>
            </div>
            <Button type="submit" disabled={isLoading || !repoUrl.trim()}>
              {isLoading ? "Searching..." : "Search"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {repoData && (
        <Card>
          <CardHeader>
            <div className="flex items-start gap-4">
              <Avatar className="h-12 w-12">
                <AvatarImage
                  src={repoData.metadata.owner.avatarUrl}
                  alt={repoData.metadata.owner.login}
                />
                <AvatarFallback>
                  {repoData.metadata.owner.login.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <CardTitle className="flex items-center gap-2">
                  {repoData.metadata.fullName}
                  {repoData.metadata.isFork && (
                    <Badge variant="secondary">Fork</Badge>
                  )}
                  {repoData.metadata.isArchived && (
                    <Badge variant="outline">Archived</Badge>
                  )}
                </CardTitle>
                <CardDescription className="mt-1">
                  {repoData.metadata.description ?? "No description"}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Stars</p>
                <p className="font-medium">
                  {repoData.metadata.stars.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Forks</p>
                <p className="font-medium">
                  {repoData.metadata.forks.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Open Issues</p>
                <p className="font-medium">
                  {repoData.metadata.openIssues.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {repoData.metadata.language && (
                <Badge variant="outline">{repoData.metadata.language}</Badge>
              )}
              {repoData.metadata.license && (
                <Badge variant="outline">{repoData.metadata.license}</Badge>
              )}
              {repoData.metadata.topics.slice(0, 5).map((topic) => (
                <Badge key={topic} variant="secondary">
                  {topic}
                </Badge>
              ))}
            </div>

            {repoData.metadata.isFork && repoData.metadata.parentRepo && (
              <Alert>
                <AlertDescription>
                  This is a fork of{" "}
                  <strong>{repoData.metadata.parentRepo.fullName}</strong>.
                  Forks are treated as independent projects with no inherited
                  funding.
                </AlertDescription>
              </Alert>
            )}

            <div className="flex gap-3 pt-2">
              <Button onClick={handleContinueToClaim}>
                Continue to Verification
              </Button>
              <Button variant="outline" asChild>
                <a
                  href={repoData.metadata.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on{" "}
                  {repoData.repo.provider === "github" ? "GitHub" : "GitLab"}
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
