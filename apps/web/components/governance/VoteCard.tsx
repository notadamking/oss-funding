"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Clock, Users, Vote } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface VoteOption {
  id: string;
  label: string;
  description?: string;
}

interface VoteResult {
  optionId: string;
  totalVotingPower: number;
  voteCount: number;
}

interface VoteCardProps {
  vote: {
    _id: string;
    type: "advisory_poll" | "priority_vote" | "direction_vote";
    title: string;
    description: string;
    options: VoteOption[];
    status: "draft" | "active" | "closed" | "archived";
    closesAt: number;
    closedAt?: number;
    votingMethod: "simple_majority" | "ranked_choice" | "quadratic";
    results?: VoteResult[];
  };
  totalResponses?: number;
  hasVoted?: boolean;
  onVote?: () => void;
  onViewResults?: () => void;
  isOwner?: boolean;
  onManage?: () => void;
}

export function VoteCard({
  vote,
  totalResponses = 0,
  hasVoted = false,
  onVote,
  onViewResults,
  isOwner = false,
  onManage,
}: VoteCardProps) {
  const isActive = vote.status === "active";
  const isClosed = vote.status === "closed" || vote.status === "archived";
  const timeRemaining = isActive
    ? formatDistanceToNow(new Date(vote.closesAt), { addSuffix: true })
    : null;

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

  const getStatusVariant = () => {
    switch (vote.status) {
      case "draft":
        return "secondary";
      case "active":
        return "default";
      case "closed":
        return "outline";
      case "archived":
        return "secondary";
      default:
        return "secondary";
    }
  };

  // Calculate total voting power for results display
  const totalVotingPower =
    vote.results?.reduce((sum, r) => sum + r.totalVotingPower, 0) || 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant={getStatusVariant()} className="text-xs">
                {vote.status.charAt(0).toUpperCase() + vote.status.slice(1)}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {getTypeLabel()}
              </Badge>
            </div>
            <CardTitle className="text-lg">{vote.title}</CardTitle>
          </div>
          <Vote className="h-5 w-5 text-muted-foreground shrink-0" />
        </div>
        <CardDescription className="line-clamp-2">
          {vote.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{totalResponses} votes</span>
          </div>
          {isActive && timeRemaining && (
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>Closes {timeRemaining}</span>
            </div>
          )}
          {isClosed && vote.closedAt && (
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>Closed {formatDistanceToNow(new Date(vote.closedAt), { addSuffix: true })}</span>
            </div>
          )}
        </div>

        {/* Results preview (if closed) */}
        {isClosed && vote.results && vote.results.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              Results
            </p>
            {vote.results
              .sort((a, b) => b.totalVotingPower - a.totalVotingPower)
              .slice(0, 3)
              .map((result) => {
                const option = vote.options.find((o) => o.id === result.optionId);
                const percentage =
                  totalVotingPower > 0
                    ? (result.totalVotingPower / totalVotingPower) * 100
                    : 0;
                return (
                  <div key={result.optionId} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{option?.label}</span>
                      <span className="text-muted-foreground">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })}
          </div>
        )}

        {/* Options preview (if active) */}
        {isActive && (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              {vote.options.length} options available
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          {isOwner && (
            <Button variant="outline" size="sm" onClick={onManage}>
              Manage
            </Button>
          )}
          {isActive && !hasVoted && (
            <Button size="sm" onClick={onVote}>
              Cast Vote
            </Button>
          )}
          {isActive && hasVoted && (
            <Button variant="outline" size="sm" onClick={onVote}>
              Change Vote
            </Button>
          )}
          {isClosed && (
            <Button variant="outline" size="sm" onClick={onViewResults}>
              View Results
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
