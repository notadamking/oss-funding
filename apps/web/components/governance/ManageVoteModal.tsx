"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, Users, Vote, Play, Square, Archive } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ManageVoteModalProps {
  voteId: Id<"governanceVotes">;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ManageVoteModal({
  voteId,
  open,
  onOpenChange,
}: ManageVoteModalProps) {
  const vote = useQuery(api.governanceVotes.get, { voteId });
  const voteResults = useQuery(api.governanceVotes.getVoteResults, { voteId });

  const publishVote = useMutation(api.governanceVotes.publish);
  const closeVote = useMutation(api.governanceVotes.closeVote);
  const archiveVote = useMutation(api.governanceVotes.archive);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!vote) {
    return null;
  }

  const isActive = vote.status === "active";
  const isDraft = vote.status === "draft";
  const isClosed = vote.status === "closed";
  const isArchived = vote.status === "archived";

  const totalVotingPower =
    voteResults?.resultsByOption
      ? Object.values(voteResults.resultsByOption).reduce(
          (sum, r) => sum + r.totalPower,
          0
        )
      : 0;

  const handlePublish = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await publishVote({ voteId });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish vote");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await closeVote({ voteId });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to close vote");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleArchive = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await archiveVote({ voteId });
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to archive vote");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTypeLabel = () => {
    switch (vote.type) {
      case "advisory_poll":
        return "Advisory Poll";
      case "priority_vote":
        return "Priority Vote";
      case "direction_vote":
        return "Direction Vote";
      default:
        return "Vote";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Badge
              variant={
                isDraft ? "secondary" : isActive ? "default" : "outline"
              }
            >
              {vote.status.charAt(0).toUpperCase() + vote.status.slice(1)}
            </Badge>
            <Badge variant="outline">{getTypeLabel()}</Badge>
          </div>
          <DialogTitle>{vote.title}</DialogTitle>
          <DialogDescription>{vote.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Stats */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{voteResults?.totalResponses ?? 0} votes</span>
            </div>
            {isActive && (
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>
                  Closes{" "}
                  {formatDistanceToNow(new Date(vote.closesAt), {
                    addSuffix: true,
                  })}
                </span>
              </div>
            )}
            {isDraft && (
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{vote.durationDays} day duration when published</span>
              </div>
            )}
          </div>

          {/* Results */}
          {(isActive || isClosed || isArchived) && voteResults && (
            <div className="space-y-3">
              <p className="text-sm font-medium">
                {isClosed || isArchived ? "Final Results" : "Current Results"}
              </p>
              {vote.options.map((option) => {
                const result = voteResults.resultsByOption[option.id];
                const percentage =
                  totalVotingPower > 0 && result
                    ? (result.totalPower / totalVotingPower) * 100
                    : 0;
                return (
                  <div key={option.id} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{option.label}</span>
                      <span className="text-muted-foreground">
                        {percentage.toFixed(1)}% ({result?.voteCount ?? 0} votes)
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })}
              {voteResults.totalResponses === 0 && (
                <p className="text-sm text-muted-foreground text-center py-2">
                  No votes cast yet
                </p>
              )}
            </div>
          )}

          {/* Options preview for drafts */}
          {isDraft && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Options</p>
              <div className="space-y-2">
                {vote.options.map((option) => (
                  <div
                    key={option.id}
                    className="p-2 border rounded text-sm"
                  >
                    <p className="font-medium">{option.label}</p>
                    {option.description && (
                      <p className="text-muted-foreground text-xs">
                        {option.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>

          {isDraft && (
            <Button onClick={handlePublish} disabled={isSubmitting}>
              <Play className="h-4 w-4 mr-2" />
              {isSubmitting ? "Publishing..." : "Publish Vote"}
            </Button>
          )}

          {isActive && (
            <Button
              variant="destructive"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              <Square className="h-4 w-4 mr-2" />
              {isSubmitting ? "Closing..." : "Close Vote Early"}
            </Button>
          )}

          {isClosed && (
            <Button
              variant="secondary"
              onClick={handleArchive}
              disabled={isSubmitting}
            >
              <Archive className="h-4 w-4 mr-2" />
              {isSubmitting ? "Archiving..." : "Archive Vote"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
