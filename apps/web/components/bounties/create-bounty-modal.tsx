"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

interface CreateBountyModalProps {
  projectId: string;
  projectName: string;
  trigger?: React.ReactNode;
}

type TargetType = "issue" | "pull_request";

const PRESET_AMOUNTS = [25, 50, 100, 250, 500];

export function CreateBountyModal({
  projectId,
  projectName,
  trigger,
}: CreateBountyModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [targetType, setTargetType] = useState<TargetType>("issue");
  const [targetNumber, setTargetNumber] = useState("");
  const [targetTitle, setTargetTitle] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [selectedAmount, setSelectedAmount] = useState<number | null>(100);
  const [customAmount, setCustomAmount] = useState("");
  const [description, setDescription] = useState("");
  const [expiryDays, setExpiryDays] = useState("30");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingTarget, setIsFetchingTarget] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finalAmount = customAmount ? parseFloat(customAmount) : selectedAmount;
  const isValidAmount = finalAmount && finalAmount >= 10;

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (value: string) => {
    setCustomAmount(value);
    setSelectedAmount(null);
  };

  const handleFetchTarget = async () => {
    if (!targetNumber) return;

    setIsFetchingTarget(true);
    setError(null);

    try {
      // Parse project name to get owner/repo
      const [owner, repo] = projectName.split("/");
      const endpoint = targetType === "issue" ? "issues" : "pulls";
      const url = `https://api.github.com/repos/${owner}/${repo}/${endpoint}/${targetNumber}`;

      const response = await fetch(url, {
        headers: {
          Accept: "application/vnd.github.v3+json",
          "User-Agent": "oss-funding-platform",
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          setError(
            `${targetType === "issue" ? "Issue" : "Pull request"} #${targetNumber} not found`
          );
          return;
        }
        setError("Failed to fetch from GitHub");
        return;
      }

      const data = await response.json();
      setTargetTitle(data.title);
      setTargetUrl(data.html_url);
    } catch (err) {
      setError("Failed to fetch target. Please check the number and try again.");
    } finally {
      setIsFetchingTarget(false);
    }
  };

  const handleSubmit = async () => {
    if (!isValidAmount || !targetNumber || !targetTitle) {
      setError("Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // TODO: Call Convex mutation to create bounty
      // For now, show a stub message
      await new Promise((resolve) => setTimeout(resolve, 1000));

      alert(
        `Bounty creation coming soon!\n\n` +
          `Project: ${projectName}\n` +
          `Target: ${targetType} #${targetNumber}\n` +
          `Amount: $${finalAmount?.toFixed(2)}\n` +
          `Title: ${targetTitle}`
      );

      setIsOpen(false);
      resetForm();
    } catch (err) {
      setError("Failed to create bounty. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setTargetType("issue");
    setTargetNumber("");
    setTargetTitle("");
    setTargetUrl("");
    setSelectedAmount(100);
    setCustomAmount("");
    setDescription("");
    setExpiryDays("30");
    setError(null);
  };

  const expiresAt = expiryDays
    ? new Date(Date.now() + parseInt(expiryDays) * 24 * 60 * 60 * 1000)
    : null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger ?? <Button>Create Bounty</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Bounty</DialogTitle>
          <DialogDescription>
            Incentivize contributions to {projectName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>Target Type</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={targetType === "issue" ? "default" : "outline"}
                size="sm"
                onClick={() => setTargetType("issue")}
              >
                Issue
              </Button>
              <Button
                type="button"
                variant={targetType === "pull_request" ? "default" : "outline"}
                size="sm"
                onClick={() => setTargetType("pull_request")}
              >
                Pull Request
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              {targetType === "issue"
                ? "Bounty is paid when the issue is closed by a merged PR"
                : "Bounty is paid when the PR is merged"}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="target-number">
              {targetType === "issue" ? "Issue" : "PR"} Number
            </Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  #
                </span>
                <Input
                  id="target-number"
                  type="number"
                  min="1"
                  placeholder="123"
                  className="pl-7"
                  value={targetNumber}
                  onChange={(e) => {
                    setTargetNumber(e.target.value);
                    setTargetTitle("");
                    setTargetUrl("");
                  }}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleFetchTarget}
                disabled={!targetNumber || isFetchingTarget}
              >
                {isFetchingTarget ? "Loading..." : "Fetch"}
              </Button>
            </div>
          </div>

          {targetTitle && (
            <div className="p-3 rounded-lg border bg-muted/50">
              <div className="flex items-start gap-2">
                <Badge variant="outline">
                  {targetType === "issue" ? "Issue" : "PR"} #{targetNumber}
                </Badge>
                <div className="flex-1">
                  <p className="font-medium text-sm">{targetTitle}</p>
                  {targetUrl && (
                    <a
                      href={targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-muted-foreground hover:underline"
                    >
                      View on GitHub
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <Label>Bounty Amount</Label>
            <div className="grid grid-cols-5 gap-2">
              {PRESET_AMOUNTS.map((amount) => (
                <Button
                  key={amount}
                  type="button"
                  variant={selectedAmount === amount ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleAmountSelect(amount)}
                >
                  ${amount}
                </Button>
              ))}
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <Input
                type="number"
                min="10"
                step="0.01"
                placeholder="Custom amount (min $10)"
                className="pl-7"
                value={customAmount}
                onChange={(e) => handleCustomAmountChange(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="expiry">Expiry (days)</Label>
            <Input
              id="expiry"
              type="number"
              min="1"
              max="365"
              placeholder="30"
              value={expiryDays}
              onChange={(e) => setExpiryDays(e.target.value)}
            />
            {expiresAt && (
              <p className="text-xs text-muted-foreground">
                Expires: {expiresAt.toLocaleDateString()}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Input
              id="description"
              placeholder="Additional context for the bounty..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Alert>
            <AlertDescription>
              Bounty funds are held in escrow until the target is completed and
              claimed by a contributor.
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setIsOpen(false);
              resetForm();
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!isValidAmount || !targetTitle || isLoading}
          >
            {isLoading
              ? "Creating..."
              : `Create $${finalAmount?.toFixed(2) ?? "0"} Bounty`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
