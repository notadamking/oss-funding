"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AttentionTokensProps {
  tokensAvailable: number;
  tokensMax: number;
  tokensUsedThisMonth: number;
  resetDate: Date;
  onSpendTokens?: (targetType: string, targetId: string, amount: number) => void;
}

interface TokenAllocation {
  id: string;
  targetType: "issue" | "pull_request";
  targetNumber: number;
  targetTitle: string;
  tokensSpent: number;
  spentAt: number;
}

// Mock allocations
const MOCK_ALLOCATIONS: TokenAllocation[] = [
  {
    id: "1",
    targetType: "issue",
    targetNumber: 42,
    targetTitle: "Add dark mode support",
    tokensSpent: 5,
    spentAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
  },
  {
    id: "2",
    targetType: "pull_request",
    targetNumber: 156,
    targetTitle: "Improve performance of list rendering",
    tokensSpent: 3,
    spentAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
  },
];

export function AttentionTokens({
  tokensAvailable,
  tokensMax,
  tokensUsedThisMonth,
  resetDate,
  onSpendTokens,
}: AttentionTokensProps) {
  const [spendAmount, setSpendAmount] = useState(1);
  const [targetUrl, setTargetUrl] = useState("");
  const [isSpending, setIsSpending] = useState(false);

  const percentUsed = (tokensUsedThisMonth / tokensMax) * 100;
  const daysUntilReset = Math.ceil(
    (resetDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const handleSpend = async () => {
    if (!targetUrl || spendAmount <= 0 || spendAmount > tokensAvailable) return;
    setIsSpending(true);
    // TODO: Parse URL and call onSpendTokens
    await new Promise((resolve) => setTimeout(resolve, 500));
    alert(`Spent ${spendAmount} token(s) on ${targetUrl} (Stub)`);
    setIsSpending(false);
    setTargetUrl("");
    setSpendAmount(1);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Attention Tokens</CardTitle>
          <CardDescription>
            Signal which issues and PRs matter most to you
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Monthly Token Budget</span>
              <span className="text-sm text-muted-foreground">
                {tokensAvailable} / {tokensMax} available
              </span>
            </div>
            <Progress value={100 - percentUsed} className="h-3" />
            <p className="text-xs text-muted-foreground">
              Tokens reset in {daysUntilReset} day{daysUntilReset !== 1 ? "s" : ""} on{" "}
              {resetDate.toLocaleDateString()}
            </p>
          </div>

          <div className="p-4 rounded-lg border bg-muted/50 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="target-url">Issue or PR URL</Label>
              <Input
                id="target-url"
                placeholder="https://github.com/owner/repo/issues/123"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="token-amount">Tokens to spend</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="token-amount"
                  type="number"
                  min={1}
                  max={tokensAvailable}
                  value={spendAmount}
                  onChange={(e) => setSpendAmount(parseInt(e.target.value) || 1)}
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">
                  of {tokensAvailable} available
                </span>
              </div>
            </div>
            <Button
              onClick={handleSpend}
              disabled={!targetUrl || spendAmount <= 0 || spendAmount > tokensAvailable || isSpending}
              className="w-full"
            >
              {isSpending ? "Spending..." : `Spend ${spendAmount} Token${spendAmount !== 1 ? "s" : ""}`}
            </Button>
          </div>

          <div className="text-sm text-muted-foreground">
            <p className="font-medium mb-2">How tokens work:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Tokens represent your attention as a sponsor</li>
              <li>Spending tokens on an issue signals priority to maintainers</li>
              <li>More tokens = higher visibility in the governance dashboard</li>
              <li>Tokens reset monthly, so use them or lose them</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your Token Activity</CardTitle>
          <CardDescription>Where you&apos;ve spent tokens this month</CardDescription>
        </CardHeader>
        <CardContent>
          {MOCK_ALLOCATIONS.length === 0 ? (
            <p className="text-center text-muted-foreground py-6">
              You haven&apos;t spent any tokens yet this month
            </p>
          ) : (
            <div className="space-y-3">
              {MOCK_ALLOCATIONS.map((allocation) => (
                <div
                  key={allocation.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs">
                        {allocation.targetType === "issue" ? "Issue" : "PR"} #
                        {allocation.targetNumber}
                      </Badge>
                    </div>
                    <p className="font-medium text-sm">{allocation.targetTitle}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(allocation.spentAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="secondary">{allocation.tokensSpent} tokens</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
