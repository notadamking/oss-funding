"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { OwnershipForm } from "@/components/ownership";
import { CheckCircle } from "lucide-react";

function SetupPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const projectId = searchParams.get("projectId") as Id<"projects"> | null;

  const project = useQuery(
    api.projects.getById,
    projectId ? { projectId } : "skip"
  );

  if (!projectId) {
    return (
      <div className="container max-w-2xl py-10">
        <Alert variant="destructive">
          <AlertDescription>Missing project ID. Please try claiming again.</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/projects/claim")}
        >
          Back to Claim
        </Button>
      </div>
    );
  }

  if (project === undefined) {
    return (
      <div className="container max-w-2xl py-10">
        <div className="text-center text-muted-foreground">Loading project...</div>
      </div>
    );
  }

  if (project === null) {
    return (
      <div className="container max-w-2xl py-10">
        <Alert variant="destructive">
          <AlertDescription>Project not found.</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/projects/claim")}
        >
          Back to Claim
        </Button>
      </div>
    );
  }

  const handleComplete = () => {
    router.push(`/projects/${project.repoOwner}/${project.repoName}`);
  };

  const handleSkip = () => {
    router.push(`/projects/${project.repoOwner}/${project.repoName}`);
  };

  return (
    <div className="container max-w-2xl py-10">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-green-600 mb-4">
          <CheckCircle className="h-6 w-6" />
          <span className="font-medium">Project claimed successfully!</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          Complete Project Setup
        </h1>
        <p className="text-muted-foreground mt-2">
          Help sponsors understand who maintains {project.repoOwner}/{project.repoName}
          by setting up your ownership classification.
        </p>
      </div>

      <OwnershipForm
        projectId={project._id}
        projectName={`${project.repoOwner}/${project.repoName}`}
        isInitialSetup={true}
        onComplete={handleComplete}
      />

      <div className="mt-4 text-center">
        <Button variant="ghost" onClick={handleSkip}>
          Skip for now
        </Button>
        <p className="text-xs text-muted-foreground mt-2">
          You can set this later from your project settings
        </p>
      </div>
    </div>
  );
}

export default function SetupPage() {
  return (
    <Suspense
      fallback={
        <div className="container max-w-2xl py-10">
          <div className="text-center text-muted-foreground">Loading...</div>
        </div>
      }
    >
      <SetupPageContent />
    </Suspense>
  );
}
