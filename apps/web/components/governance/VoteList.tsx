"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { VoteCard } from "./VoteCard";
import { CastVoteModal } from "./CastVoteModal";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface VoteListProps {
  projectId: Id<"projects">;
  isOwner?: boolean;
  onManageVote?: (voteId: Id<"governanceVotes">) => void;
}

export function VoteList({ projectId, isOwner = false, onManageVote }: VoteListProps) {
  const [selectedVoteId, setSelectedVoteId] = useState<Id<"governanceVotes"> | null>(null);
  const [castVoteOpen, setCastVoteOpen] = useState(false);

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
          <VoteCard
            key={vote._id}
            vote={vote}
            isOwner={isOwner}
            onVote={() => handleVote(vote._id)}
            onManage={() => onManageVote?.(vote._id)}
            onViewResults={() => {
              // TODO: Open results modal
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
            Active ({activeVotes?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="closed">
            Closed ({closedVotes?.length ?? 0})
          </TabsTrigger>
          {isOwner && (
            <TabsTrigger value="drafts">
              Drafts ({draftVotes?.length ?? 0})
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
    </>
  );
}
