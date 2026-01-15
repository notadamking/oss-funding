"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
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
import { useDevMode } from "@/hooks/use-dev-mode";

type VerificationMethod = "token" | "oauth";
type ClaimStatus = "pending" | "verifying" | "success" | "failed";

interface OAuthVerificationData {
  owner: string;
  repo: string;
  githubUsername: string;
  githubUserId: number;
  verifiedAt: number;
  hasAdminAccess: boolean;
}

function generateVerificationToken(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let token = "oss-funding-";
  for (let i = 0; i < 16; i++) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
}

/**
 * Get or create a verification token for a specific repo.
 * Persists in sessionStorage so it survives page refreshes.
 */
function getOrCreateVerificationToken(owner: string, name: string): string {
  const storageKey = `oss-funding-verify-${owner}-${name}`;

  if (typeof window !== "undefined") {
    const stored = sessionStorage.getItem(storageKey);
    if (stored) {
      return stored;
    }
    const newToken = generateVerificationToken();
    sessionStorage.setItem(storageKey, newToken);
    return newToken;
  }

  return generateVerificationToken();
}

/**
 * Decode a base64url encoded string (browser-compatible)
 */
function decodeBase64Url(str: string): string {
  // Convert base64url to base64
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  // Add padding if needed
  const padding = base64.length % 4;
  if (padding) {
    base64 += "=".repeat(4 - padding);
  }
  // Decode using atob (available in browser)
  return decodeURIComponent(
    atob(base64)
      .split("")
      .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
      .join("")
  );
}

function ConfirmPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const devMode = useDevMode();
  const claimWithOAuth = useMutation(api.projects.claimWithOAuth);
  const claimWithToken = useMutation(api.projects.claimWithToken);
  const [claimedProjectId, setClaimedProjectId] = useState<string | null>(null);
  const [repoData, setRepoData] = useState<{
    repo: ParsedRepo;
    metadata: RepoMetadata;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [claimStatus, setClaimStatus] = useState<ClaimStatus>("pending");
  const [verificationToken, setVerificationToken] = useState<string>("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [oauthVerificationData, setOauthVerificationData] = useState<OAuthVerificationData | null>(null);
  const [isClaimingProject, setIsClaimingProject] = useState(false);

  const provider = searchParams.get("provider");
  const owner = searchParams.get("owner");
  const name = searchParams.get("name");
  const method = searchParams.get("method") as VerificationMethod | null;
  const oauthVerified = searchParams.get("oauth_verified");
  const oauthToken = searchParams.get("verification_token");

  // Initialize verification token from sessionStorage
  useEffect(() => {
    if (owner && name && method === "token") {
      setVerificationToken(getOrCreateVerificationToken(owner, name));
    }
  }, [owner, name, method]);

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

    // Check for OAuth verification callback
    if (method === "oauth" && oauthVerified === "true" && oauthToken && !isClaimingProject) {
      const processOAuthClaim = async () => {
        try {
          const verificationData = JSON.parse(
            decodeBase64Url(oauthToken)
          ) as OAuthVerificationData;

          // Verify the token data matches the current repo
          if (
            verificationData.owner !== owner ||
            verificationData.repo !== name ||
            !verificationData.hasAdminAccess
          ) {
            setError("Verification data mismatch. Please try again.");
            return;
          }

          setOauthVerificationData(verificationData);
          setIsClaimingProject(true);
          setClaimStatus("verifying");

          // Wait for repo data to be loaded
          const response = await fetch(
            `/api/repo?url=${encodeURIComponent(`${owner}/${name}`)}`
          );
          const data = await response.json();

          if (!response.ok) {
            setError(data.error || "Failed to fetch repository data");
            setClaimStatus("failed");
            return;
          }

          // Call the Convex mutation to claim the project
          const result = await claimWithOAuth({
            provider: "github",
            repoOwner: data.repo.owner,
            repoName: data.repo.name,
            repoUrl: data.metadata.htmlUrl || `https://github.com/${data.repo.owner}/${data.repo.name}`,
            repoId: String(data.metadata.id || `github-${data.repo.owner}-${data.repo.name}`),
            name: data.metadata.name || data.repo.name,
            description: data.metadata.description,
            isFork: data.metadata.isFork || false,
            parentRepoId: data.metadata.parentRepoId,
            topics: data.metadata.topics,
            language: data.metadata.language,
            stars: data.metadata.stars,
            githubUsername: verificationData.githubUsername,
            githubUserId: verificationData.githubUserId,
            verifiedAt: verificationData.verifiedAt,
            isDevMode: devMode.enabled,
          });

          setClaimedProjectId(result.projectId);
          setClaimStatus("success");
          setRepoData(data);
        } catch (err) {
          console.error("OAuth claim error:", err);
          setError(err instanceof Error ? err.message : "Failed to claim project. Please try again.");
          setClaimStatus("failed");
        }
      };

      processOAuthClaim();
    }
  }, [provider, owner, name, method, router, oauthVerified, oauthToken, claimWithOAuth, isClaimingProject]);

  const checkVerification = useCallback(async () => {
    if (!repoData || method !== "token" || !verificationToken) return;

    setIsVerifying(true);
    setClaimStatus("verifying");
    setError(null);

    try {
      // Use the default branch from metadata, fallback to common defaults
      const branch = repoData.metadata.defaultBranch || "main";

      // Use our API route to avoid CORS issues with raw.githubusercontent.com
      const params = new URLSearchParams({
        provider: repoData.repo.provider,
        owner: repoData.repo.owner,
        repo: repoData.repo.name,
        branch,
      });

      const response = await fetch(`/api/verify-file?${params}`);
      const data = await response.json();

      if (!response.ok) {
        setClaimStatus("pending");
        setError(data.error || "Failed to check verification file.");
        return;
      }

      if (!data.found) {
        setClaimStatus("pending");
        setError(
          `Verification file not found on branch '${branch}'. Please add .well-known/oss-funding.json and push to ${branch}.`
        );
        return;
      }

      if (data.error) {
        setClaimStatus("failed");
        setError(data.error);
        return;
      }

      if (data.verification === verificationToken) {
        // Token verified! Now claim the project
        try {
          const result = await claimWithToken({
            provider: repoData.repo.provider,
            repoOwner: repoData.repo.owner,
            repoName: repoData.repo.name,
            repoUrl: repoData.metadata.url,
            repoId: repoData.metadata.id,
            name: repoData.metadata.name,
            description: repoData.metadata.description ?? undefined,
            isFork: repoData.metadata.isFork,
            parentRepoId: repoData.metadata.parentRepo?.fullName,
            topics: repoData.metadata.topics,
            language: repoData.metadata.language ?? undefined,
            stars: repoData.metadata.stars,
            isDevMode: devMode.enabled,
          });
          setClaimedProjectId(result.projectId);
          setClaimStatus("success");
          setError(null);
        } catch (claimErr) {
          setClaimStatus("failed");
          setError(claimErr instanceof Error ? claimErr.message : "Failed to claim project");
        }
      } else {
        setClaimStatus("failed");
        setError(
          `Token mismatch. Expected: "${verificationToken.slice(0, 20)}..." but found: "${String(data.verification || "").slice(0, 20)}..."`
        );
      }
    } catch (err) {
      setClaimStatus("pending");
      setError("Failed to check verification. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  }, [repoData, method, verificationToken, claimWithToken]);

  const copyToClipboard = (text: string, label?: string) => {
    navigator.clipboard.writeText(text);
    toast.success(label ? `${label} copied to clipboard` : "Copied to clipboard");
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
              {oauthVerificationData && (
                <span className="block mt-1 text-xs">
                  Verified as <strong>@{oauthVerificationData.githubUsername}</strong> with admin access
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {method === "oauth" && oauthVerificationData && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-3 py-2 rounded-md">
                <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                <span>Verified via GitHub OAuth</span>
              </div>
            )}
            {devMode.enabled ? (
              <Alert className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
                <AlertTitle className="text-yellow-700 dark:text-yellow-400">Development Mode Active</AlertTitle>
                <AlertDescription className="text-yellow-600 dark:text-yellow-500">
                  {devMode.warning || "Payout delays are reduced for testing."}{" "}
                  {devMode.payoutDelayDays === 0
                    ? "Payouts are instant in dev mode."
                    : `Payout delay is ${devMode.payoutDelayDays} day(s) instead of 7.`}
                </AlertDescription>
              </Alert>
            ) : (
              <Alert>
                <AlertTitle>7-Day Payout Delay Active</AlertTitle>
                <AlertDescription>
                  Your project is now claimed. There is a 7-day waiting period
                  before you can receive payouts. This protects against fraudulent
                  claims.
                </AlertDescription>
              </Alert>
            )}
            <Alert>
              <AlertTitle>Complete Setup</AlertTitle>
              <AlertDescription>
                Set up your ownership classification to help sponsors understand
                who maintains this project.
              </AlertDescription>
            </Alert>
            <div className="flex gap-3">
              <Button
                onClick={() => {
                  if (claimedProjectId) {
                    router.push(`/projects/claim/setup?projectId=${claimedProjectId}`);
                  } else {
                    router.push(`/projects/${repoData.repo.owner}/${repoData.repo.name}`);
                  }
                }}
              >
                Complete Setup
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  router.push(
                    `/projects/${repoData.repo.owner}/${repoData.repo.name}`
                  )
                }
              >
                Skip for Now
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
                      Create{" "}
                      <code className="bg-muted px-1 py-0.5 rounded">
                        .well-known/oss-funding.json
                      </code>{" "}
                      in your repository with the following content:
                    </p>
                    <div className="bg-muted p-3 rounded-md font-mono text-sm">
                      <pre>{JSON.stringify({ verification: verificationToken }, null, 2)}</pre>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() => copyToClipboard(JSON.stringify({ verification: verificationToken }, null, 2), "JSON")}
                    >
                      Copy JSON
                    </Button>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">
                      Step 2: Commit and push
                    </h4>
                    <div className="bg-muted p-3 rounded-md font-mono text-sm space-y-1">
                      <p>mkdir -p .well-known</p>
                      <p>
                        echo &apos;{JSON.stringify({ verification: verificationToken })}&apos; &gt;
                        .well-known/oss-funding.json
                      </p>
                      <p>git add .well-known/oss-funding.json</p>
                      <p>git commit -m &quot;Add OSS funding verification&quot;</p>
                      <p>git push</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() =>
                        copyToClipboard(
                          `mkdir -p .well-known && echo '${JSON.stringify({ verification: verificationToken })}' > .well-known/oss-funding.json && git add .well-known/oss-funding.json && git commit -m "Add OSS funding verification" && git push`,
                          "Commands"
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

          {method === "oauth" && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  OAuth Verification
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
                      : "Ready"}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Verify ownership via your GitHub admin access
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                    <h4 className="font-medium">How it works:</h4>
                    <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                      <li>Click the button below to authorize with GitHub</li>
                      <li>We&apos;ll check if you have admin access to <strong>{repoData?.metadata.fullName}</strong></li>
                      <li>If verified, your project is instantly claimed</li>
                    </ol>
                  </div>

                  <Alert>
                    <AlertTitle>Permissions Required</AlertTitle>
                    <AlertDescription>
                      This will request temporary access to check your repository permissions.
                      We only verify admin access - no changes are made to your repository.
                    </AlertDescription>
                  </Alert>

                  <div className="pt-2">
                    <Button
                      onClick={() => {
                        if (repoData) {
                          setIsVerifying(true);
                          const returnUrl = `/projects/claim/confirm?provider=${provider}&owner=${owner}&name=${name}&method=oauth`;
                          window.location.href = `/api/github/verify-oauth?owner=${encodeURIComponent(repoData.repo.owner)}&repo=${encodeURIComponent(repoData.repo.name)}&returnUrl=${encodeURIComponent(returnUrl)}`;
                        }
                      }}
                      disabled={isVerifying || !repoData}
                      className="w-full sm:w-auto"
                    >
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                      </svg>
                      {isVerifying ? "Redirecting to GitHub..." : "Verify with GitHub"}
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
