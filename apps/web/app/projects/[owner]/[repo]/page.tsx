"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { useDevMode } from "@/hooks/use-dev-mode";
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
import {
  SponsorModal,
  PoolStats,
  TransactionsList,
} from "@/components/funding";
import {
  CreateBountyModal,
  BountyList,
  BountyStats,
} from "@/components/bounties";
import { DownstreamSettings, DependencyTree } from "@/components/allocation";
import { VoteList, CreateVoteModal } from "@/components/governance";
import { TierList, TierManager } from "@/components/tiers";
import { OwnershipBadge } from "@/components/ownership";
import { ProjectPackages } from "@/components/packages";
import { RefreshCw, Trash2 } from "lucide-react";

interface PageProps {
  params: Promise<{
    owner: string;
    repo: string;
  }>;
}

export default function ProjectDetailPage({ params }: PageProps) {
  const { owner, repo } = use(params);

  // All hooks must be called before any early returns
  const { user } = useAuth();
  const devMode = useDevMode();
  const enableDevModeMutation = useMutation(api.projects.enableDevMode);
  const [devModeLoading, setDevModeLoading] = useState(false);
  const [devModeResult, setDevModeResult] = useState<string | null>(null);
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);
  const [clearLoading, setClearLoading] = useState(false);
  const triggerMaintainerSync = useMutation(api.maintainerSync.triggerManualSync);
  const clearPendingMaintainers = useMutation(api.maintainerSync.clearPendingMaintainers);

  const project = useQuery(api.projects.getByRepo, {
    provider: "github",
    repoOwner: owner,
    repoName: repo,
  });

  // Only fetch funding data if we have a project
  const fundingPool = useQuery(
    api.funding.getPoolByProject,
    project ? { projectId: project._id } : "skip"
  );

  const transactions = useQuery(
    api.funding.getTransactionsByProject,
    project ? { projectId: project._id, limit: 10 } : "skip"
  );

  const sponsorships = useQuery(
    api.funding.getSponsorshipsByProject,
    project ? { projectId: project._id, activeOnly: false } : "skip"
  );

  const bounties = useQuery(
    api.bounties.getByProject,
    project ? { projectId: project._id } : "skip"
  );

  const tiers = useQuery(
    api.tiers.listByProject,
    project ? { projectId: project._id } : "skip"
  );

  const activeVotes = useQuery(
    api.governanceVotes.listByProject,
    project ? { projectId: project._id, status: "active" } : "skip"
  );

  const linkedPackages = useQuery(
    api.packages.listByProject,
    project ? { projectId: project._id } : "skip"
  );

  const projectWithDetails = useQuery(
    api.projects.getWithFunding,
    project ? { projectId: project._id } : "skip"
  );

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
            This project has not been claimed yet. <Link href="/projects/claim" className="underline">Claim it now</Link> if you are a maintainer.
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

  const sponsorCount = sponsorships?.length ?? 0;
  const openBountyCount = bounties?.filter((b) => b.status === "open").length ?? 0;
  const tierCount = tiers?.length ?? 0;
  const activeVoteCount = activeVotes?.length ?? 0;
  const packageCount = linkedPackages?.length ?? 0;

  // Check if current user is project owner for management UI
  const isOwner = !!(user && project.claimedBy === user._id);

  const handleEnableDevMode = async () => {
    setDevModeLoading(true);
    setDevModeResult(null);
    try {
      const result = await enableDevModeMutation({ projectId: project._id });
      setDevModeResult(result.message);
    } catch (error) {
      setDevModeResult(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setDevModeLoading(false);
    }
  };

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
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-bold tracking-tight">
                {owner}/{repo}
              </h1>
              <Badge
                variant={project.status === "claimed" ? "default" : "secondary"}
              >
                {project.status}
              </Badge>
              <Badge variant="outline">{project.planType} plan</Badge>
              <OwnershipBadge
                ownerType={project.ownerType}
                ownerName={project.ownerName}
                companyType={project.companyType}
              />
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
              <SponsorModal
                projectName={`${owner}/${repo}`}
                projectId={project._id}
              />
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="funding">Funding</TabsTrigger>
          <TabsTrigger value="tiers">
            Tiers
            {tierCount > 0 && (
              <Badge className="ml-2 bg-primary/15 text-primary hover:bg-primary/15">
                {tierCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="bounties">
            Bounties
            {openBountyCount > 0 && (
              <Badge className="ml-2 bg-primary/15 text-primary hover:bg-primary/15">
                {openBountyCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="packages">
            Packages
            {packageCount > 0 && (
              <Badge className="ml-2 bg-primary/15 text-primary hover:bg-primary/15">
                {packageCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
          <TabsTrigger value="governance">
            Governance
            {activeVoteCount > 0 && (
              <Badge className="ml-2 bg-primary/15 text-primary hover:bg-primary/15">
                {activeVoteCount}
              </Badge>
            )}
          </TabsTrigger>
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
                {project.claimedAt && (() => {
                  const claimedDate = new Date(project.claimedAt);
                  // In dev mode, payouts are enabled after 1 minute; otherwise 7 days
                  const delayMs = project.isDevMode ? 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
                  const waitingPeriodEnd = new Date(project.claimedAt + delayMs);
                  const now = new Date();
                  const isInWaitingPeriod = now < waitingPeriodEnd;

                  if (project.isDevMode) {
                    return (
                      <>
                        <p className="text-xs text-muted-foreground mt-1">
                          Claimed {claimedDate.toLocaleDateString()}
                        </p>
                        <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                          Payouts enabled (dev mode)
                        </p>
                      </>
                    );
                  }

                  const daysRemaining = Math.ceil((waitingPeriodEnd.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));

                  return (
                    <>
                      <p className="text-xs text-muted-foreground mt-1">
                        Claimed {claimedDate.toLocaleDateString()}
                      </p>
                      {isInWaitingPeriod && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                          {daysRemaining} day{daysRemaining !== 1 ? 's' : ''} until payouts enabled
                        </p>
                      )}
                    </>
                  );
                })()}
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

          {/* Tiers and Governance Summary */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Sponsorship Tiers</CardTitle>
                <CardDescription>
                  {tierCount} tier{tierCount !== 1 ? "s" : ""} available
                </CardDescription>
              </CardHeader>
              <CardContent>
                {tiers && tiers.length > 0 ? (
                  <div className="space-y-2">
                    {tiers.slice(0, 3).map((tier) => (
                      <div key={tier._id} className="flex items-center justify-between text-sm">
                        <span>{tier.name}</span>
                        <span className="text-muted-foreground">
                          ${(tier.monthlyCostCents / 100).toFixed(0)}/mo
                        </span>
                      </div>
                    ))}
                    {tiers.length > 3 && (
                      <p className="text-xs text-muted-foreground">
                        +{tiers.length - 3} more tier{tiers.length - 3 !== 1 ? "s" : ""}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No tiers configured yet
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Active Votes</CardTitle>
                <CardDescription>
                  {activeVoteCount} active vote{activeVoteCount !== 1 ? "s" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {activeVotes && activeVotes.length > 0 ? (
                  <div className="space-y-2">
                    {activeVotes.slice(0, 2).map((vote) => (
                      <div key={vote._id} className="text-sm">
                        <p className="font-medium truncate">{vote.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {vote.closesAt
                            ? `Ends ${new Date(vote.closesAt).toLocaleDateString()}`
                            : "No end date"}
                        </p>
                      </div>
                    ))}
                    {activeVotes.length > 2 && (
                      <p className="text-xs text-muted-foreground">
                        +{activeVotes.length - 2} more vote{activeVotes.length - 2 !== 1 ? "s" : ""}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No active votes right now
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {project.claimedAt && !project.isDevMode && (
            <Alert>
              <AlertDescription className="flex items-center justify-between">
                <span>
                  {new Date() < new Date(project.claimedAt + 7 * 24 * 60 * 60 * 1000)
                    ? "This project was recently claimed. Payouts will be enabled after a 7-day waiting period to ensure verification integrity."
                    : "7-day waiting period has passed. Payouts are now enabled."}
                </span>
                {isOwner && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleEnableDevMode}
                    disabled={devModeLoading}
                    className="ml-4 shrink-0"
                  >
                    {devModeLoading ? "Enabling..." : "Enable Dev Mode"}
                  </Button>
                )}
              </AlertDescription>
            </Alert>
          )}

          {devModeResult && (
            <Alert className={devModeResult.startsWith("Error") ? "border-red-500" : "border-green-500"}>
              <AlertDescription>{devModeResult}</AlertDescription>
            </Alert>
          )}

          {project.isDevMode && (
            <Alert className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
              <AlertDescription>
                <strong>Dev Mode Active:</strong> This project is in development mode. Payout delays are set to 1 minute instead of 7 days.
              </AlertDescription>
            </Alert>
          )}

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

        <TabsContent value="tiers" className="space-y-6">
          {isOwner ? (
            <TierManager projectId={project._id} />
          ) : (
            <>
              <div>
                <h2 className="text-xl font-semibold">Sponsorship Tiers</h2>
                <p className="text-sm text-muted-foreground">
                  Choose a support level that works for you
                </p>
              </div>
              <TierList
                projectId={project._id}
                showSelectButton={true}
                isOwnerView={false}
              />
              <Card>
                <CardHeader>
                  <CardTitle>How Tiers Work</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-2">
                  <p>
                    Sponsorship tiers help you choose a level of support that fits your budget.
                    Each tier includes:
                  </p>
                  <ul className="list-disc list-inside space-y-1">
                    <li><strong>Monthly cost:</strong> Your recurring contribution amount</li>
                    <li><strong>Attention tokens:</strong> Used to vote on project priorities</li>
                    <li><strong>Expectations:</strong> Soft commitments from maintainers (not contractual)</li>
                  </ul>
                  <p className="pt-2">
                    Custom amounts are also supported and will be matched to the appropriate tier.
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="funding" className="space-y-6">
          <PoolStats
            pool={fundingPool}
            isLoading={fundingPool === undefined}
          />

          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                Funding activity for this project
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TransactionsList
                transactions={transactions}
                isLoading={transactions === undefined}
              />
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
              {sponsorCount === 0 ? (
                <div className="text-center py-6">
                  <p className="text-muted-foreground mb-3">
                    No sponsors yet. Be the first to support this project!
                  </p>
                  <SponsorModal
                    projectName={`${owner}/${repo}`}
                    projectId={project._id}
                    trigger={<Button>Become a Sponsor</Button>}
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {sponsorCount} sponsor{sponsorCount !== 1 ? "s" : ""}
                  </p>
                  {/* TODO: Display sponsor avatars and details */}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bounties" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Bounties</h2>
              <p className="text-sm text-muted-foreground">
                Rewards for contributing to this project
              </p>
            </div>
            <CreateBountyModal
              projectId={project._id}
              projectName={`${owner}/${repo}`}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Bounty Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <BountyStats bounties={bounties} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Open Bounties</CardTitle>
              <CardDescription>
                Contribute to earn these rewards
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BountyList
                bounties={bounties?.filter((b) => b.status === "open")}
                isLoading={bounties === undefined}
                emptyMessage="No open bounties. Create one to incentivize contributions!"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Completed Bounties</CardTitle>
              <CardDescription>
                Previously claimed and paid bounties
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BountyList
                bounties={bounties?.filter(
                  (b) => b.status === "paid" || b.status === "claimed"
                )}
                isLoading={bounties === undefined}
                emptyMessage="No completed bounties yet"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="packages" className="space-y-6">
          <ProjectPackages
            projectId={project._id}
            repoOwner={owner}
            repoName={repo}
            isOwner={isOwner}
          />
        </TabsContent>

        <TabsContent value="dependencies" className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold">Downstream Funding</h2>
            <p className="text-sm text-muted-foreground">
              Share funding with the open source projects you depend on
            </p>
          </div>

          <DownstreamSettings
            projectId={project._id}
            projectName={`${owner}/${repo}`}
          />

          <DependencyTree projectId={project._id} repoOwner={owner} repoName={repo} />
        </TabsContent>

        <TabsContent value="governance" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Governance</h2>
              <p className="text-sm text-muted-foreground">
                Participate in project decisions and signal priorities
              </p>
            </div>
            {isOwner && (
              <CreateVoteModal projectId={project._id} />
            )}
          </div>

          <VoteList
            projectId={project._id}
            isOwner={isOwner}
          />

          <Card>
            <CardHeader>
              <CardTitle>How Voting Works</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>
                Governance votes let sponsors signal their preferences on project direction.
                Votes are <strong>advisory only</strong> - maintainers retain full authority.
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Advisory polls:</strong> General direction questions</li>
                <li><strong>Priority votes:</strong> What should be worked on next</li>
                <li><strong>Direction votes:</strong> Major project decisions</li>
              </ul>
              <p className="pt-2">
                <strong>Quadratic voting:</strong> Voting power = √(tokens spent), reducing whale influence.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintainers" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Maintainers</CardTitle>
                  <CardDescription>
                    People responsible for this project
                  </CardDescription>
                </div>
                {isOwner && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      setSyncLoading(true);
                      setSyncResult(null);
                      try {
                        await triggerMaintainerSync({ projectId: project._id });
                        setSyncResult("Sync started! Maintainers will be updated shortly.");
                      } catch (err) {
                        setSyncResult(err instanceof Error ? err.message : "Failed to sync");
                      } finally {
                        setSyncLoading(false);
                      }
                    }}
                    disabled={syncLoading}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${syncLoading ? "animate-spin" : ""}`} />
                    {syncLoading ? "Syncing..." : "Refresh from GitHub"}
                  </Button>
                )}
              </div>
              {syncResult && (
                <Alert className="mt-4">
                  <AlertDescription>{syncResult}</AlertDescription>
                </Alert>
              )}
            </CardHeader>
            <CardContent>
              {(projectWithDetails?.maintainers && projectWithDetails.maintainers.length > 0) ||
               (projectWithDetails?.pendingMaintainers && projectWithDetails.pendingMaintainers.length > 0) ? (
                <div className="space-y-4">
                  {/* Active maintainers */}
                  {projectWithDetails.maintainers?.map((maintainer) => (
                    <div key={maintainer._id} className="flex items-center gap-4 p-3 border rounded-lg">
                      <Avatar>
                        {maintainer.user?.image && (
                          <AvatarImage src={maintainer.user.image} alt={maintainer.user.name || "Maintainer"} />
                        )}
                        <AvatarFallback>
                          {maintainer.user?.name?.charAt(0)?.toUpperCase() || (maintainer.role === "primary" ? "P" : "M")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium">
                          {maintainer.user?.name || "Unknown User"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {maintainer.user?.email || "No email"}
                        </p>
                      </div>
                      <Badge variant={maintainer.role === "primary" ? "default" : "secondary"}>
                        {maintainer.role}
                      </Badge>
                    </div>
                  ))}

                  {/* Pending maintainers (GitHub collaborators not yet signed up) */}
                  {projectWithDetails.pendingMaintainers && projectWithDetails.pendingMaintainers.length > 0 && (
                    <div className="flex items-center justify-between py-2 border-t mt-4 pt-4">
                      <p className="text-sm text-muted-foreground">
                        {projectWithDetails.pendingMaintainers.length} pending maintainer{projectWithDetails.pendingMaintainers.length !== 1 ? "s" : ""} (GitHub collaborators not yet signed up)
                      </p>
                      {isOwner && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={async () => {
                            setClearLoading(true);
                            setSyncResult(null);
                            try {
                              const result = await clearPendingMaintainers({ projectId: project._id });
                              setSyncResult(`Cleared ${result.deleted} pending maintainer${result.deleted !== 1 ? "s" : ""}.`);
                            } catch (err) {
                              setSyncResult(err instanceof Error ? err.message : "Failed to clear");
                            } finally {
                              setClearLoading(false);
                            }
                          }}
                          disabled={clearLoading}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          {clearLoading ? "Clearing..." : "Clear All Pending"}
                        </Button>
                      )}
                    </div>
                  )}
                  {projectWithDetails.pendingMaintainers?.map((pending) => (
                    <div key={pending._id} className="flex items-center gap-4 p-3 border rounded-lg border-dashed">
                      <Avatar>
                        <AvatarImage
                          src={`https://avatars.githubusercontent.com/u/${pending.githubId}`}
                          alt={pending.githubUsername}
                        />
                        <AvatarFallback>
                          {pending.githubUsername.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium">
                          @{pending.githubUsername}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          GitHub {pending.permission} access
                        </p>
                      </div>
                      <Badge variant="outline">
                        pending
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No maintainers found.</p>
                  {isOwner && (
                    <p className="text-sm mt-2">
                      Click &quot;Refresh from GitHub&quot; to sync maintainers from your repository.
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
