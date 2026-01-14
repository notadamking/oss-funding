"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { ParsedRepo, RepoMetadata } from "@/lib/repo";

type VerificationMethod = "token" | "pr" | "oauth";
type ClaimStatus = "pending" | "verifying" | "success" | "failed";

function generateVerificationToken(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let token = "oss-funding-";
  for (let i = 0; i < 16; i++) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
}

function ConfirmPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [repoData, setRepoData] = useState<{
    repo: ParsedRepo;
    metadata: RepoMetadata;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [claimStatus, setClaimStatus] = useState<ClaimStatus>("pending");
  const [verificationToken] = useState(() => generateVerificationToken());
  const [isVerifying, setIsVerifying] = useState(false);

  const provider = searchParams.get("provider");
  const owner = searchParams.get("owner");
  const name = searchParams.get("name");
  const method = searchParams.get("method") as VerificationMethod | null;

  useEffect(() => {
    if (!provider || !owner || !name || !method) {
      router.push("/projects/claim");
      return;
    }

    const repoOwner = owner;
    const repoName = name;

    const fetchRepoData = async () => {
      try {
        const response = await fetch(
          `/api/repo?url=${encodeURIComponent(`${repoOwner}/${repoName}`)}`
        );
        const data = await response.json();

        if (!response.ok) {
          setError(data.error);
          return;
        }

        setRepoData(data);
      } catch (err) {
        setError("Failed to fetch repository data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRepoData();
  }, [provider, owner, name, method, router]);

  const checkVerification = useCallback(async () => {
    if (!repoData || method !== "token") return;

    setIsVerifying(true);
    setClaimStatus("verifying");

    try {
      // Check if the verification file exists in the repo
      const fileUrl =
        repoData.repo.provider === "github"
          ? `https://raw.githubusercontent.com/${repoData.repo.owner}/${repoData.repo.name}/HEAD/.oss-funding-verify`
          : `https://gitlab.com/${repoData.repo.owner}/${repoData.repo.name}/-/raw/HEAD/.oss-funding-verify`;

      const response = await fetch(fileUrl);

      if (!response.ok) {
        setClaimStatus("pending");
        setError(
          "Verification file not found. Please add the file and try again."
        );
        return;
      }

      const content = await response.text();

      if (content.trim().includes(verificationToken)) {
        setClaimStatus("success");
        setError(null);
      } else {
        setClaimStatus("failed");
        setError(
          "Verification token mismatch. Please ensure the file contains the exact token."
        );
      }
    } catch (err) {
      setClaimStatus("pending");
      setError("Failed to check verification. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  }, [repoData, method, verificationToken]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (isLoading) {
    return (
      <div className="container max-w-2xl py-10">
        <div className="text-center text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (error && claimStatus !== "pending" && claimStatus !== "failed") {
    return (
      <div className="container max-w-2xl py-10">
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/projects/claim")}
        >
          Back to Search
        </Button>
      </div>
    );
  }

  if (!repoData || !method) {
    return (
      <div className="container max-w-2xl py-10">
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>Missing required parameters</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/projects/claim")}
        >
          Back to Search
        </Button>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-10">
      <div className="mb-8">
        <Button
          variant="ghost"
          className="mb-4 -ml-4"
          onClick={() => router.back()}
        >
          ← Back
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">
          Complete Verification
        </h1>
        <p className="text-muted-foreground mt-2">
          Follow the steps below to verify ownership of{" "}
          <strong>{repoData.metadata.fullName}</strong>
        </p>
      </div>

      {claimStatus === "success" ? (
        <Card className="border-green-500">
          <CardHeader>
            <CardTitle className="text-green-600 flex items-center gap-2">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Verification Successful!
            </CardTitle>
            <CardDescription>
              You have successfully claimed {repoData.metadata.fullName}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertTitle>7-Day Payout Delay Active</AlertTitle>
              <AlertDescription>
                Your project is now claimed. There is a 7-day waiting period
                before you can receive payouts. This protects against fraudulent
                claims.
              </AlertDescription>
            </Alert>
            <div className="flex gap-3">
              <Button
                onClick={() =>
                  router.push(
                    `/projects/${repoData.repo.owner}/${repoData.repo.name}`
                  )
                }
              >
                View Project Page
              </Button>
              <Button variant="outline" onClick={() => router.push("/projects/my")}>
                My Projects
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {method === "token" && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  File Verification
                  <Badge
                    variant={
                      claimStatus === "verifying"
                        ? "secondary"
                        : claimStatus === "failed"
                        ? "destructive"
                        : "outline"
                    }
                  >
                    {claimStatus === "verifying"
                      ? "Checking..."
                      : claimStatus === "failed"
                      ? "Failed"
                      : "Pending"}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Add a verification file to your repository
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">
                      Step 1: Create the verification file
                    </h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Create a file named{" "}
                      <code className="bg-muted px-1 py-0.5 rounded">
                        .oss-funding-verify
                      </code>{" "}
                      in the root of your repository with the following content:
                    </p>
                    <div className="flex gap-2">
                      <Input
                        value={verificationToken}
                        readOnly
                        className="font-mono text-sm"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(verificationToken)}
                      >
                        Copy
                      </Button>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">
                      Step 2: Commit and push
                    </h4>
                    <div className="bg-muted p-3 rounded-md font-mono text-sm space-y-1">
                      <p>
                        echo &quot;{verificationToken}&quot; &gt;
                        .oss-funding-verify
                      </p>
                      <p>git add .oss-funding-verify</p>
                      <p>git commit -m &quot;Add OSS funding verification&quot;</p>
                      <p>git push</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() =>
                        copyToClipboard(
                          `echo "${verificationToken}" > .oss-funding-verify && git add .oss-funding-verify && git commit -m "Add OSS funding verification" && git push`
                        )
                      }
                    >
                      Copy Commands
                    </Button>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Step 3: Verify</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Once you&apos;ve pushed the file, click the button below to
                      verify your ownership.
                    </p>
                    <Button
                      onClick={checkVerification}
                      disabled={isVerifying}
                    >
                      {isVerifying ? "Verifying..." : "Check Verification"}
                    </Button>
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          )}

          {method === "pr" && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Pull Request Verification</CardTitle>
                <CardDescription>
                  This verification method is not yet available
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Alert>
                  <AlertDescription>
                    PR verification requires GitHub App installation, which is
                    coming soon. Please use File Verification for now.
                  </AlertDescription>
                </Alert>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => router.back()}
                >
                  Choose Different Method
                </Button>
              </CardContent>
            </Card>
          )}

          {method === "oauth" && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>OAuth Verification</CardTitle>
                <CardDescription>
                  This verification method is not yet available
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Alert>
                  <AlertDescription>
                    OAuth verification requires GitHub OAuth configuration. Please
                    use File Verification for now.
                  </AlertDescription>
                </Alert>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => router.back()}
                >
                  Choose Different Method
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

export default function ConfirmPage() {
  return (
    <Suspense
      fallback={
        <div className="container max-w-2xl py-10">
          <div className="text-center text-muted-foreground">Loading...</div>
        </div>
      }
    >
      <ConfirmPageContent />
    </Suspense>
  );
}
