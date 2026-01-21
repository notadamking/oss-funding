# Backend Functions Reference

This document describes the Convex backend functions available in the OSS Funding platform.

## Function Types

- **Query**: Read-only, reactive data fetching
- **Mutation**: Write operations that modify data
- **Action**: Server-side operations with external API calls
- **Internal**: Not exposed to clients, used by other functions

---

## Projects (`api.projects`)

### Queries

#### `listClaimed`
Get all claimed projects.
```typescript
api.projects.listClaimed({ limit?: number })
// Returns: Project[]
```

#### `getById`
Fetch a single project by ID.
```typescript
api.projects.getById({ projectId: Id<"projects"> })
// Returns: Project | null
```

#### `getByRepo`
Lookup project by repository coordinates.
```typescript
api.projects.getByRepo({
  provider: "github" | "gitlab",
  repoOwner: string,
  repoName: string
})
// Returns: Project | null
```

#### `getMyProjects`
Get current user's claimed projects. Requires authentication.
```typescript
api.projects.getMyProjects()
// Returns: (Project & { role: string })[]
```

#### `getWithFunding`
Get project with funding pool and maintainers.
```typescript
api.projects.getWithFunding({ projectId: Id<"projects"> })
// Returns: { project, pool, maintainers }
```

### Mutations

#### `claimWithToken`
Claim project using token file verification.
```typescript
api.projects.claimWithToken({
  provider: "github" | "gitlab",
  repoOwner: string,
  repoName: string,
  repoUrl: string,
  repoId?: string,
  name: string,
  description?: string,
  verificationToken: string,
  isDevMode?: boolean
})
// Returns: { projectId, status }
```

#### `claimWithOAuth`
Claim project using OAuth verification.
```typescript
api.projects.claimWithOAuth({
  // Same as claimWithToken plus:
  githubUsername: string,
  githubUserId: string
})
```

#### `updateOwnership`
Change project ownership classification.
```typescript
api.projects.updateOwnership({
  projectId: Id<"projects">,
  ownerType: "individual" | "community" | "company",
  ownerName: string,
  companyType?: "for_profit" | "public_benefit" | "non_profit",
  reason?: string
})
```

#### `enableDevMode`
Enable development mode for faster testing.
```typescript
api.projects.enableDevMode({ projectId: Id<"projects"> })
// Returns: { accelerated: number } // count of payouts accelerated
```

---

## Funding (`api.funding`)

### Queries

#### `getPoolByProject`
Get current funding pool status.
```typescript
api.funding.getPoolByProject({ projectId: Id<"projects"> })
// Returns: FundingPool | null
```

#### `getTransactionsByProject`
Get recent transactions.
```typescript
api.funding.getTransactionsByProject({
  projectId: Id<"projects">,
  limit?: number
})
// Returns: Transaction[]
```

#### `getSponsorshipsByProject`
Get sponsorships for a project.
```typescript
api.funding.getSponsorshipsByProject({
  projectId: Id<"projects">,
  activeOnly?: boolean
})
// Returns: Sponsorship[]
```

### Mutations

#### `createOneTimeSponsorship`
Create a one-time contribution.
```typescript
api.funding.createOneTimeSponsorship({
  sponsorId: Id<"users">,
  projectId: Id<"projects">,
  amountCents: number,
  currency: string,
  stripePaymentIntentId?: string
})
// Returns: { sponsorshipId, transactionId }
```

#### `createDependencyFunding`
Create recurring sponsorships for multiple dependencies.
```typescript
api.funding.createDependencyFunding({
  allocations: Array<{ projectId: Id<"projects">, amountCents: number }>,
  totalBudgetCents: number,
  currency: string
})
// Returns: { created: number, skipped: number }
```

---

## Packages (`api.packages`)

### Queries

#### `getByName`
Lookup package by name.
```typescript
api.packages.getByName({
  name: string,
  registry: string // "npm"
})
// Returns: Package | null
```

#### `listByProject`
Get packages linked to a project.
```typescript
api.packages.listByProject({ projectId: Id<"projects"> })
// Returns: Package[]
```

#### `listByStatus`
Filter packages by link status.
```typescript
api.packages.listByStatus({
  status: "unlinked" | "pending_verification" | "verified",
  limit?: number
})
// Returns: Package[]
```

#### `search`
Search packages by name.
```typescript
api.packages.search({
  query: string,
  limit?: number
})
// Returns: Package[]
```

### Mutations

#### `linkToProject`
Link a package to a project (owner only).
```typescript
api.packages.linkToProject({
  packageId: Id<"packages">,
  projectId: Id<"projects">
})
// Returns: { success: boolean }
```

#### `fundPackage`
Fund a package directly.
```typescript
api.packages.fundPackage({
  packageId: Id<"packages">,
  amountCents: number,
  currency: string
})
// Returns: { success: boolean, poolUpdated: boolean }
```

---

## Bounties (`api.bounties`)

### Queries

#### `getByProject`
Get bounties for a project.
```typescript
api.bounties.getByProject({
  projectId: Id<"projects">,
  status?: "open" | "claimed" | "paid" | "cancelled"
})
// Returns: Bounty[]
```

#### `listOpen`
Get all open bounties.
```typescript
api.bounties.listOpen({ limit?: number })
// Returns: Bounty[]
```

### Mutations

#### `create`
Create a new PR bounty.
```typescript
api.bounties.create({
  projectId: Id<"projects">,
  createdBy: Id<"users">,
  targetType: "pull_request",
  targetNumber: number,
  targetTitle: string,
  targetUrl: string,
  amountCents: number,
  currency: string,
  description?: string,
  expiresAt?: number
})
// Returns: { bountyId }
```

#### `claim`
Claim an open bounty.
```typescript
api.bounties.claim({
  bountyId: Id<"bounties">,
  claimedBy: Id<"users">
})
```

#### `payout`
Pay out a claimed bounty.
```typescript
api.bounties.payout({ bountyId: Id<"bounties"> })
```

#### `cancel`
Cancel an open bounty.
```typescript
api.bounties.cancel({ bountyId: Id<"bounties"> })
```

---

## Tiers (`api.tiers`)

### Queries

#### `listByProject`
Get all tiers for a project.
```typescript
api.tiers.listByProject({ projectId: Id<"projects"> })
// Returns: Tier[]
```

#### `getTierForAmount`
Find the qualifying tier for an amount.
```typescript
api.tiers.getTierForAmount({
  projectId: Id<"projects">,
  amountCents: number
})
// Returns: Tier | null
```

### Mutations

#### `initializeDefaults`
Create default tiers for a project.
```typescript
api.tiers.initializeDefaults({ projectId: Id<"projects"> })
```

#### `create`
Create a new tier.
```typescript
api.tiers.create({
  projectId: Id<"projects">,
  name: string,
  monthlyCostCents: number,
  attentionTokens: number,
  expectations: string[]
})
// Returns: { tierId }
```

#### `update`
Update an existing tier.
```typescript
api.tiers.update({
  tierId: Id<"sponsorshipTiers">,
  name?: string,
  monthlyCostCents?: number,
  attentionTokens?: number,
  expectations?: string[],
  sortOrder?: number
})
```

#### `remove`
Delete a tier (no active sponsorships).
```typescript
api.tiers.remove({ tierId: Id<"sponsorshipTiers"> })
```

---

## Governance (`api.governanceVotes`)

### Queries

#### `listByProject`
Get votes for a project.
```typescript
api.governanceVotes.listByProject({
  projectId: Id<"projects">,
  status?: "draft" | "active" | "closed" | "archived"
})
// Returns: Vote[]
```

#### `getActiveVotes`
Get active votes for a project.
```typescript
api.governanceVotes.getActiveVotes({ projectId: Id<"projects"> })
// Returns: Vote[]
```

#### `getVoteResults`
Get aggregated results for a vote.
```typescript
api.governanceVotes.getVoteResults({ voteId: Id<"governanceVotes"> })
// Returns: { optionId, totalVotingPower, voteCount }[]
```

### Mutations

#### `create`
Create a new governance vote.
```typescript
api.governanceVotes.create({
  projectId: Id<"projects">,
  type: "advisory_poll" | "priority_vote" | "direction_vote",
  title: string,
  description: string,
  options: Array<{ id: string, label: string, description?: string }>,
  durationDays: number, // 1-30
  visibility: "public" | "sponsor_only",
  votingMethod: "simple_majority" | "ranked_choice" | "quadratic",
  publishImmediately?: boolean
})
// Returns: { voteId }
```

#### `publish`
Publish a draft vote.
```typescript
api.governanceVotes.publish({ voteId: Id<"governanceVotes"> })
```

#### `castVote`
Cast a vote (sponsor only).
```typescript
api.governanceVotes.castVote({
  voteId: Id<"governanceVotes">,
  optionId?: string, // for simple/quadratic
  rankedOptions?: string[], // for ranked choice
  tokensToSpend: number
})
```

#### `closeVote`
Manually close an active vote.
```typescript
api.governanceVotes.closeVote({ voteId: Id<"governanceVotes"> })
```

---

## Users (`api.users`)

### Queries

#### `currentUser`
Get the authenticated user.
```typescript
api.users.currentUser()
// Returns: User | null
```

#### `getNotifications`
Get user notifications.
```typescript
api.users.getNotifications({
  userId: Id<"users">,
  unreadOnly?: boolean,
  limit?: number
})
// Returns: Notification[]
```

### Mutations

#### `markNotificationRead`
Mark a notification as read.
```typescript
api.users.markNotificationRead({ notificationId: Id<"notifications"> })
```

---

## Maintainer Sync (`api.maintainerSync`)

### Queries

#### `getSyncHistory`
Get sync log history.
```typescript
api.maintainerSync.getSyncHistory({
  projectId: Id<"projects">,
  limit?: number
})
// Returns: SyncLog[]
```

### Mutations

#### `triggerManualSync`
Trigger immediate sync from GitHub.
```typescript
api.maintainerSync.triggerManualSync({ projectId: Id<"projects"> })
```

#### `clearPendingMaintainers`
Clear all pending maintainers.
```typescript
api.maintainerSync.clearPendingMaintainers({ projectId: Id<"projects"> })
```

---

## GitHub (`api.github`)

### Queries

#### `getCredentials`
Get current user's GitHub credential metadata.
```typescript
api.github.getCredentials()
// Returns: { githubUsername, scope, hasToken, updatedAt }
```

### Mutations

#### `storeCredentials`
Store GitHub OAuth credentials.
```typescript
api.github.storeCredentials({
  accessToken: string,
  githubUsername?: string,
  scope?: string,
  tokenType?: string
})
```

#### `deleteCredentials`
Remove GitHub connection.
```typescript
api.github.deleteCredentials()
```
