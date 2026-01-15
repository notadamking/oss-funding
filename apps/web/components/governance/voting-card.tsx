"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface VotingOption {
  id: string;
  label: string;
  votes: number;
  percentage: number;
}

interface VotingCardProps {
  id: string;
  title: string;
  description: string;
  targetType: "issue" | "pull_request" | "proposal";
  targetNumber?: number;
  targetUrl?: string;
  options: VotingOption[];
  totalVotes: number;
  userVoteWeight: number;
  userVotedOptionId?: string;
  isActive: boolean;
  endsAt?: number;
  onVote?: (optionId: string) => void;
}

export function VotingCard({
  id,
  title,
  description,
  targetType,
  targetNumber,
  targetUrl,
  options,
  totalVotes,
  userVoteWeight,
  userVotedOptionId,
  isActive,
  endsAt,
  onVote,
}: VotingCardProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(
    userVotedOptionId ?? null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleVote = async () => {
    if (!selectedOption || !onVote) return;
    setIsSubmitting(true);
    await onVote(selectedOption);
    setIsSubmitting(false);
  };

  const hasVoted = !!userVotedOptionId;
  const timeRemaining = endsAt
    ? Math.max(0, endsAt - Date.now())
    : null;
  const daysRemaining = timeRemaining
    ? Math.ceil(timeRemaining / (1000 * 60 * 60 * 24))
    : null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {targetType === "issue"
                  ? `Issue #${targetNumber}`
                  : targetType === "pull_request"
                  ? `PR #${targetNumber}`
                  : "Proposal"}
              </Badge>
              {isActive ? (
                <Badge variant="default">Active</Badge>
              ) : (
                <Badge variant="secondary">Closed</Badge>
              )}
            </div>
            <CardTitle className="text-lg">
              {targetUrl ? (
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  {title}
                </a>
              ) : (
                title
              )}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-3">
          {options.map((option) => (
            <div key={option.id} className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2">
                  {isActive && !hasVoted && (
                    <input
                      type="radio"
                      name={`vote-${id}`}
                      value={option.id}
                      checked={selectedOption === option.id}
                      onChange={() => setSelectedOption(option.id)}
                      className="h-4 w-4"
                    />
                  )}
                  <span
                    className={
                      userVotedOptionId === option.id ? "font-medium" : ""
                    }
                  >
                    {option.label}
                    {userVotedOptionId === option.id && (
                      <span className="text-xs text-muted-foreground ml-2">
                        (Your vote)
                      </span>
                    )}
                  </span>
                </label>
                <span className="text-sm text-muted-foreground">
                  {option.votes} votes ({option.percentage.toFixed(1)}%)
                </span>
              </div>
              <Progress value={option.percentage} className="h-2" />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-sm text-muted-foreground pt-2 border-t">
          <span>{totalVotes} total votes</span>
          {daysRemaining !== null && isActive && (
            <span>
              {daysRemaining} day{daysRemaining !== 1 ? "s" : ""} remaining
            </span>
          )}
        </div>
      </CardContent>

      {isActive && !hasVoted && (
        <CardFooter>
          <div className="flex items-center justify-between w-full">
            <span className="text-sm text-muted-foreground">
              Your vote weight: {userVoteWeight.toFixed(2)}
            </span>
            <Button
              onClick={handleVote}
              disabled={!selectedOption || isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Cast Vote"}
            </Button>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
