"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Coins, Info } from "lucide-react";

interface CastVoteModalProps {
  voteId: Id<"governanceVotes">;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVoted?: () => void;
}

export function CastVoteModal({
  voteId,
  open,
  onOpenChange,
  onVoted,
}: CastVoteModalProps) {
  const vote = useQuery(api.governanceVotes.get, { voteId });
  const castVote = useMutation(api.governanceVotes.castVote);

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [tokensToSpend, setTokensToSpend] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // TODO: Get user's available attention tokens from their sponsorship
  const availableTokens = 100; // Placeholder

  if (!vote) {
    return null;
  }

  const votingPower =
    vote.votingMethod === "quadratic"
      ? Math.sqrt(tokensToSpend).toFixed(2)
      : tokensToSpend;

  const handleSubmit = async () => {
    setError(null);

    if (!selectedOption) {
      setError("Please select an option");
      return;
    }

    if (tokensToSpend < 1) {
      setError("Must spend at least 1 token");
      return;
    }

    if (tokensToSpend > availableTokens) {
      setError("Not enough tokens");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await castVote({
        voteId,
        optionId: selectedOption,
        tokensToSpend,
      });
      console.log("Vote cast result:", result);

      onOpenChange(false);
      onVoted?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cast vote");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{vote.title}</DialogTitle>
          <DialogDescription>{vote.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Voting Method Info */}
          <div className="flex items-start gap-2 p-3 bg-muted rounded-lg">
            <Info className="h-4 w-4 mt-0.5 shrink-0" />
            <div className="text-sm">
              {vote.votingMethod === "quadratic" ? (
                <>
                  <strong>Quadratic Voting:</strong> Your voting power is the
                  square root of tokens spent. This reduces the influence of
                  large token holders.
                </>
              ) : vote.votingMethod === "ranked_choice" ? (
                <>
                  <strong>Ranked Choice:</strong> Rank options in order of
                  preference. If no option wins majority, votes are redistributed.
                </>
              ) : (
                <>
                  <strong>Simple Majority:</strong> Each token counts equally.
                  Option with most votes wins.
                </>
              )}
            </div>
          </div>

          {/* Options */}
          <div className="space-y-2">
            <Label>Select an Option</Label>
            <RadioGroup
              value={selectedOption || ""}
              onValueChange={setSelectedOption}
              className="space-y-2"
            >
              {vote.options.map((option) => (
                <div
                  key={option.id}
                  className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                  onClick={() => setSelectedOption(option.id)}
                >
                  <RadioGroupItem value={option.id} id={option.id} />
                  <div className="space-y-1">
                    <Label htmlFor={option.id} className="cursor-pointer font-medium">
                      {option.label}
                    </Label>
                    {option.description && (
                      <p className="text-sm text-muted-foreground">
                        {option.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Token Allocation */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Tokens to Spend</Label>
              <div className="flex items-center gap-2">
                <Coins className="h-4 w-4 text-amber-500" />
                <span className="text-sm">
                  {availableTokens} available
                </span>
              </div>
            </div>

            <Slider
              value={[tokensToSpend]}
              onValueChange={([value]) => setTokensToSpend(value)}
              max={availableTokens}
              min={1}
              step={1}
            />

            <div className="flex justify-between text-sm">
              <span>{tokensToSpend} tokens</span>
              <Badge variant="secondary">
                Voting Power: {votingPower}
              </Badge>
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !selectedOption}>
            {isSubmitting ? "Submitting..." : "Cast Vote"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
