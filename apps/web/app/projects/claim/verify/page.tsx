"use client";

import { useState, useEffect, Suspense } from "react";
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
import type { ParsedRepo, RepoMetadata } from "@/lib/repo";

type VerificationMethod = "token" | "pr" | "oauth";

interface VerificationOption {
  id: VerificationMethod;
  title: string;
  description: string;
  steps: string[];
  available: boolean;
  recommendedFor?: string;
}

const VERIFICATION_OPTIONS: VerificationOption[] = [
  {
    id: "token",
    title: "File Verification",
    description: "Add a verification file to your repository",
    steps: [
      "Create a file named .oss-funding-verify in your repo root",
      "Add the verification token we provide to the file",
      "Commit and push to your default branch",
      "Click verify once the file is pushed",
    ],
    available: true,
    recommendedFor: "Quick and simple verification",
  },
  {
    id: "pr",
    title: "Pull Request Verification",
    description: "We'll open a PR that you merge to verify ownership",
    steps: [
      "We create a PR adding a funding config file",
      "Review and merge the PR to your default branch",
      "Verification completes automatically on merge",
    ],
    available: false, // Requires GitHub App installation
    recommendedFor: "Automated verification with PR review",
  },
  {
    id: "oauth",
    title: "OAuth Verification",
    description: "Verify via your GitHub/GitLab admin access",
    steps: [
      "Connect your GitHub/GitLab account",
      "We check if you have admin access to the repository",
      "Instant verification if you have permissions",
    ],
    available: false, // Requires OAuth to be configured
    recommendedFor: "Instant verification for repo admins",
  },
];

function VerifyPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedMethod, setSelectedMethod] =
    useState<VerificationMethod | null>(null);
  const [repoData, setRepoData] = useState<{
    repo: ParsedRepo;
    metadata: RepoMetadata;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const provider = searchParams.get("provider");
  const owner = searchParams.get("owner");
  const name = searchParams.get("name");

  useEffect(() => {
    if (!provider || !owner || !name) {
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
  }, [provider, owner, name, router]);

  const handleSelectMethod = (method: VerificationMethod) => {
    setSelectedMethod(method);
  };

  const handleContinue = () => {
    if (selectedMethod && repoData) {
      const params = new URLSearchParams({
        provider: repoData.repo.provider,
        owner: repoData.repo.owner,
        name: repoData.repo.name,
        method: selectedMethod,
      });
      router.push(`/projects/claim/confirm?${params.toString()}`);
    }
  };

  if (isLoading) {
    return (
      <div className="container max-w-2xl py-10">
        <div className="text-center text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (error || !repoData) {
    return (
      <div className="container max-w-2xl py-10">
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error ?? "Repository not found"}</AlertDescription>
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
          Verify Ownership
        </h1>
        <p className="text-muted-foreground mt-2">
          Choose how you want to verify your ownership of{" "}
          <strong>{repoData.metadata.fullName}</strong>
        </p>
      </div>

      <Alert className="mb-6">
        <AlertTitle>7-Day Payout Delay</AlertTitle>
        <AlertDescription>
          After verification, there is a mandatory 7-day delay before you can
          receive payouts. This protects against fraudulent claims and gives the
          community time to flag issues.
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        {VERIFICATION_OPTIONS.map((option) => (
          <Card
            key={option.id}
            className={`cursor-pointer transition-colors ${
              selectedMethod === option.id
                ? "border-primary ring-2 ring-primary ring-offset-2"
                : option.available
                ? "hover:border-primary/50"
                : "opacity-60 cursor-not-allowed"
            }`}
            onClick={() => option.available && handleSelectMethod(option.id)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  {option.title}
                  {!option.available && (
                    <Badge variant="secondary">Coming Soon</Badge>
                  )}
                </CardTitle>
                {option.recommendedFor && option.available && (
                  <Badge variant="outline" className="text-xs">
                    {option.recommendedFor}
                  </Badge>
                )}
              </div>
              <CardDescription>{option.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                {option.steps.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-3 mt-6">
        <Button
          onClick={handleContinue}
          disabled={!selectedMethod}
        >
          Continue with{" "}
          {selectedMethod
            ? VERIFICATION_OPTIONS.find((o) => o.id === selectedMethod)?.title
            : "Selected Method"}
        </Button>
        <Button variant="outline" onClick={() => router.push("/projects/claim")}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="container max-w-2xl py-10">
          <div className="text-center text-muted-foreground">Loading...</div>
        </div>
      }
    >
      <VerifyPageContent />
    </Suspense>
  );
}
