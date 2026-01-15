"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { VotingCard } from "./voting-card";
import { AttentionTokens } from "./attention-tokens";

interface GovernanceTabProps {
  projectId: string;
  projectName: string;
}

// Mock data for active votes
const MOCK_VOTES = [
  {
    id: "1",
    title: "Prioritize WebSocket support",
    description: "Should we prioritize adding real-time WebSocket support?",
    targetType: "issue" as const,
    targetNumber: 234,
    targetUrl: "https://github.com/example/repo/issues/234",
    options: [
      { id: "yes", label: "Yes, high priority", votes: 15, percentage: 60 },
      { id: "medium", label: "Medium priority", votes: 7, percentage: 28 },
      { id: "no", label: "No, not needed", votes: 3, percentage: 12 },
    ],
    totalVotes: 25,
    isActive: true,
    endsAt: Date.now() + 5 * 24 * 60 * 60 * 1000,
  },
  {
    id: "2",
    title: "Breaking change in v3.0",
    description: "Vote on whether to include the proposed API changes in v3.0",
    targetType: "proposal" as const,
    options: [
      { id: "approve", label: "Approve changes", votes: 22, percentage: 55 },
      { id: "modify", label: "Modify first", votes: 12, percentage: 30 },
      { id: "reject", label: "Reject changes", votes: 6, percentage: 15 },
    ],
    totalVotes: 40,
    isActive: true,
    endsAt: Date.now() + 12 * 24 * 60 * 60 * 1000,
  },
];

const MOCK_HISTORICAL_VOTES = [
  {
    id: "3",
    title: "Deprecate legacy API",
    description: "Should we deprecate the v1 API endpoints?",
    targetType: "proposal" as const,
    options: [
      { id: "yes", label: "Yes, deprecate", votes: 45, percentage: 75 },
      { id: "no", label: "No, keep it", votes: 15, percentage: 25 },
    ],
    totalVotes: 60,
    isActive: false,
    userVotedOptionId: "yes",
  },
];

// Mock token data
const MOCK_TOKEN_DATA = {
  tokensAvailable: 7,
  tokensMax: 10,
  tokensUsedThisMonth: 3,
  resetDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
};

export function GovernanceTab({ projectId, projectName }: GovernanceTabProps) {
  const [activeTab, setActiveTab] = useState("votes");

  // Mock user vote weight based on contribution history
  const userVoteWeight = 1.5;

  const handleVote = async (voteId: string, optionId: string) => {
    // TODO: Submit vote to backend
    console.log("Vote submitted:", { voteId, optionId });
    alert(`Vote cast for option ${optionId} on vote ${voteId} (Stub)`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Governance</h2>
          <p className="text-sm text-muted-foreground">
            Participate in project decisions and signal priorities
          </p>
        </div>
        <Badge variant="outline">
          Vote weight: {userVoteWeight.toFixed(2)}x
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="votes">
            Active Votes
            <Badge variant="secondary" className="ml-2">
              {MOCK_VOTES.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="tokens">Attention Tokens</TabsTrigger>
          <TabsTrigger value="history">Vote History</TabsTrigger>
        </TabsList>

        <TabsContent value="votes" className="space-y-4 mt-4">
          {MOCK_VOTES.length === 0 ? (
            <Card>
              <CardContent className="py-6">
                <p className="text-center text-muted-foreground">
                  No active votes at the moment
                </p>
              </CardContent>
            </Card>
          ) : (
            MOCK_VOTES.map((vote) => (
              <VotingCard
                key={vote.id}
                {...vote}
                userVoteWeight={userVoteWeight}
                onVote={(optionId) => handleVote(vote.id, optionId)}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="tokens" className="mt-4">
          <AttentionTokens
            {...MOCK_TOKEN_DATA}
            onSpendTokens={(targetType, targetId, amount) => {
              console.log("Spending tokens:", { targetType, targetId, amount });
            }}
          />
        </TabsContent>

        <TabsContent value="history" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Your Voting History</CardTitle>
              <CardDescription>
                Past votes you&apos;ve participated in
              </CardDescription>
            </CardHeader>
            <CardContent>
              {MOCK_HISTORICAL_VOTES.length === 0 ? (
                <p className="text-center text-muted-foreground py-6">
                  You haven&apos;t voted on anything yet
                </p>
              ) : (
                <div className="space-y-4">
                  {MOCK_HISTORICAL_VOTES.map((vote) => (
                    <VotingCard
                      key={vote.id}
                      {...vote}
                      userVoteWeight={userVoteWeight}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Vote Weight Explained</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>
                Your vote weight is calculated based on your contribution history:
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>Base weight: 1.0x</li>
                <li>+0.1x for each month of active sponsorship</li>
                <li>+0.25x for completing bounties</li>
                <li>Quadratic voting reduces whale influence</li>
              </ul>
              <p className="pt-2">
                Current weight: <strong>{userVoteWeight.toFixed(2)}x</strong>
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
