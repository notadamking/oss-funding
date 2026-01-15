"use client";

import { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { GitPullRequest, AlertCircle, ExternalLink } from "lucide-react";

interface CreateBountyModalProps {
  projectId: string;
  projectName: string;
  trigger?: React.ReactNode;
}

interface PullRequest {
  number: number;
  title: string;
  html_url: string;
  user: {
    login: string;
    avatar_url: string;
  };
  created_at: string;
  draft: boolean;
}

const PRESET_AMOUNTS = [25, 50, 100, 250, 500];

export function CreateBountyModal({
  projectId,
  projectName,
  trigger,
}: CreateBountyModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openPRs, setOpenPRs] = useState<PullRequest[]>([]);
  const [selectedPR, setSelectedPR] = useState<PullRequest | null>(null);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(100);
  const [customAmount, setCustomAmount] = useState("");
  const [description, setDescription] = useState("");
  const [expiryDays, setExpiryDays] = useState("30");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingPRs, setIsFetchingPRs] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finalAmount = customAmount ? parseFloat(customAmount) : selectedAmount;
  const isValidAmount = finalAmount && finalAmount >= 10;

  // Fetch open PRs when modal opens
  useEffect(() => {
    if (isOpen && openPRs.length === 0) {
      fetchOpenPRs();
    }
  }, [isOpen]);

  const fetchOpenPRs = async () => {
    setIsFetchingPRs(true);
    setError(null);

    try {
      const [owner, repo] = projectName.split("/");
      const url = `https://api.github.com/repos/${owner}/${repo}/pulls?state=open&per_page=50`;

      const response = await fetch(url, {
        headers: {
          Accept: "application/vnd.github.v3+json",
          "User-Agent": "oss-funding-platform",
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          setError("Repository not found");
          return;
        }
        setError("Failed to fetch pull requests from GitHub");
        return;
      }

      const data: PullRequest[] = await response.json();
      setOpenPRs(data);
    } catch (err) {
      setError("Failed to load pull requests. Please try again.");
    } finally {
      setIsFetchingPRs(false);
    }
  };

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (value: string) => {
    setCustomAmount(value);
    setSelectedAmount(null);
  };

  const handlePRSelect = (prNumber: string) => {
    const pr = openPRs.find((p) => p.number.toString() === prNumber);
    setSelectedPR(pr || null);
  };

  const handleSubmit = async () => {
    if (!isValidAmount || !selectedPR) {
      setError("Please select a PR and enter a valid amount");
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
          `PR: #${selectedPR.number} - ${selectedPR.title}\n` +
          `Amount: $${finalAmount?.toFixed(2)}\n`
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
    setSelectedPR(null);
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
        {trigger ?? <Button>Create PR Bounty</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitPullRequest className="h-5 w-5" />
            Create PR Review Bounty
          </DialogTitle>
          <DialogDescription>
            Incentivize PR reviews for {projectName}. Bounties are paid when the
            PR is reviewed and acknowledged.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* PR Selection */}
          <div className="space-y-2">
            <Label>Select Pull Request</Label>
            {isFetchingPRs ? (
              <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-4 w-32" />
              </div>
            ) : openPRs.length === 0 ? (
              <div className="flex items-center gap-2 p-3 rounded-lg border bg-muted/50 text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm">
                  No open pull requests found.{" "}
                  <button
                    className="underline hover:text-foreground"
                    onClick={fetchOpenPRs}
                  >
                    Refresh
                  </button>
                </span>
              </div>
            ) : (
              <Select
                value={selectedPR?.number.toString() || ""}
                onValueChange={handlePRSelect}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose an open PR..." />
                </SelectTrigger>
                <SelectContent>
                  {openPRs.map((pr) => (
                    <SelectItem key={pr.number} value={pr.number.toString()}>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-muted-foreground">
                          #{pr.number}
                        </span>
                        <span className="truncate max-w-[300px]">{pr.title}</span>
                        {pr.draft && (
                          <Badge variant="outline" className="text-xs">
                            Draft
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <p className="text-xs text-muted-foreground">
              Only open pull requests can have bounties created.
            </p>
          </div>

          {/* Selected PR Details */}
          {selectedPR && (
            <div className="p-3 rounded-lg border bg-muted/50">
              <div className="flex items-start gap-3">
                <GitPullRequest className="h-5 w-5 text-green-600 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">PR #{selectedPR.number}</Badge>
                    {selectedPR.draft && (
                      <Badge variant="secondary" className="text-xs">
                        Draft
                      </Badge>
                    )}
                  </div>
                  <p className="font-medium text-sm mt-1 truncate">
                    {selectedPR.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    <span>by {selectedPR.user.login}</span>
                    <span>•</span>
                    <a
                      href={selectedPR.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline inline-flex items-center gap-1"
                    >
                      View on GitHub
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bounty Amount */}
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

          {/* Expiry */}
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

          {/* Description */}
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
              <strong>PR Review Bounties:</strong> Funds are held in escrow and
              paid when the PR is reviewed/acknowledged by maintainers. This
              bounty is only visible to project maintainers.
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
            disabled={!isValidAmount || !selectedPR || isLoading}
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
