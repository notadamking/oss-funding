"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { VoteCard } from "./VoteCard";
import { CastVoteModal } from "./CastVoteModal";
import { ManageVoteModal } from "./ManageVoteModal";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

// Component that wraps VoteCard with query for vote results
function VoteCardWithData({
  vote,
  isOwner,
  onVote,
  onManage,
  onViewResults,
}: {
  vote: {
    _id: Id<"governanceVotes">;
    type: "advisory_poll" | "priority_vote" | "direction_vote";
    title: string;
    description: string;
    options: { id: string; label: string; description?: string }[];
    status: "draft" | "active" | "closed" | "archived";
    closesAt: number;
    closedAt?: number;
    votingMethod: "simple_majority" | "ranked_choice" | "quadratic";
    results?: { optionId: string; totalVotingPower: number; voteCount: number }[];
  };
  isOwner: boolean;
  onVote: () => void;
  onManage: () => void;
  onViewResults: () => void;
}) {
  const voteResults = useQuery(api.governanceVotes.getVoteResults, { voteId: vote._id });
  const hasVoted = useQuery(api.governanceVotes.hasUserVoted, { voteId: vote._id });

  return (
    <VoteCard
      vote={vote}
      totalResponses={voteResults?.totalResponses ?? 0}
      hasVoted={hasVoted ?? false}
      isOwner={isOwner}
      onVote={onVote}
      onManage={onManage}
      onViewResults={onViewResults}
    />
  );
}

interface VoteListProps {
  projectId: Id<"projects">;
  isOwner?: boolean;
}

export function VoteList({ projectId, isOwner = false }: VoteListProps) {
  const [selectedVoteId, setSelectedVoteId] = useState<Id<"governanceVotes"> | null>(null);
  const [castVoteOpen, setCastVoteOpen] = useState(false);
  const [manageVoteOpen, setManageVoteOpen] = useState(false);

  const activeVotes = useQuery(api.governanceVotes.listByProject, {
    projectId,
    status: "active",
  });
  const closedVotes = useQuery(api.governanceVotes.listByProject, {
    projectId,
    status: "closed",
  });
  const draftVotes = useQuery(api.governanceVotes.listByProject, {
    projectId,
    status: "draft",
  });

  const handleVote = (voteId: Id<"governanceVotes">) => {
    setSelectedVoteId(voteId);
    setCastVoteOpen(true);
  };

  const handleManage = (voteId: Id<"governanceVotes">) => {
    setSelectedVoteId(voteId);
    setManageVoteOpen(true);
  };

  const renderVotes = (votes: typeof activeVotes, emptyMessage: string) => {
    if (votes === undefined) {
      return (
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      );
    }

    if (votes.length === 0) {
      return (
        <div className="text-center py-8 text-muted-foreground">
          <p>{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="grid gap-4 md:grid-cols-2">
        {votes.map((vote) => (
          <VoteCardWithData
            key={vote._id}
            vote={vote}
            isOwner={isOwner}
            onVote={() => handleVote(vote._id)}
            onManage={() => handleManage(vote._id)}
            onViewResults={() => {
              // View results just opens manage modal for now
              handleManage(vote._id);
            }}
          />
        ))}
      </div>
    );
  };

  return (
    <>
      <Tabs defaultValue="active" className="w-full">
        <TabsList>
          <TabsTrigger value="active">
            Active
            <Badge className="ml-2 bg-primary/15 text-primary hover:bg-primary/15">
              {activeVotes?.length ?? 0}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="closed">
            Closed
            <Badge className="ml-2 bg-primary/15 text-primary hover:bg-primary/15">
              {closedVotes?.length ?? 0}
            </Badge>
          </TabsTrigger>
          {isOwner && (
            <TabsTrigger value="drafts">
              Drafts
              <Badge className="ml-2 bg-primary/15 text-primary hover:bg-primary/15">
                {draftVotes?.length ?? 0}
              </Badge>
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="active" className="mt-4">
          {renderVotes(activeVotes, "No active votes right now.")}
        </TabsContent>

        <TabsContent value="closed" className="mt-4">
          {renderVotes(closedVotes, "No completed votes yet.")}
        </TabsContent>

        {isOwner && (
          <TabsContent value="drafts" className="mt-4">
            {renderVotes(draftVotes, "No draft votes.")}
          </TabsContent>
        )}
      </Tabs>

      {selectedVoteId && (
        <CastVoteModal
          voteId={selectedVoteId}
          open={castVoteOpen}
          onOpenChange={setCastVoteOpen}
        />
      )}

      {selectedVoteId && (
        <ManageVoteModal
          voteId={selectedVoteId}
          open={manageVoteOpen}
          onOpenChange={setManageVoteOpen}
        />
      )}
    </>
  );
}
