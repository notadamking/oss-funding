# Database Schema Reference

This document describes the Convex database schema used by the OSS Funding platform.

## Tables Overview

### Core Entities
- `users` - User accounts
- `projects` - Claimed repositories
- `packages` - NPM packages

### Relationships
- `projectMaintainers` - Project team members
- `pendingMaintainers` - Awaiting signup
- `projectDependencies` - Upstream/downstream

### Funding
- `fundingPools` - Project balances
- `sponsorships` - Recurring/one-time
- `transactions` - Audit log
- `pendingPayouts` - Delayed funds

### Features
- `bounties` - PR rewards
- `sponsorshipTiers` - Funding levels
- `governanceVotes` - Polls
- `voteResponses` - Vote records
- `votes` - Attention signals

### Support
- `notifications` - User alerts
- `githubCredentials` - OAuth tokens
- Audit logs

---

## Users & Authentication

### users
Extended Convex Auth user table.

| Field | Type | Description |
|-------|------|-------------|
| `name` | string? | Display name |
| `image` | string? | Avatar URL |
| `email` | string? | Email address |
| `emailVerificationTime` | number? | Verification timestamp |
| `githubId` | string? | GitHub user ID |
| `githubUsername` | string? | GitHub username |
| `githubAccessToken` | string? | OAuth token |

**Indexes:** `by_email`

### githubCredentials
Stores OAuth tokens separately.

| Field | Type | Description |
|-------|------|-------------|
| `userId` | Id<"users"> | Owner |
| `accessToken` | string | OAuth token |
| `githubUsername` | string? | Username |
| `scope` | string? | OAuth scopes |
| `tokenType` | string? | Token type |

**Indexes:** `by_user`

---

## Projects Domain

### projects
Core project records.

| Field | Type | Description |
|-------|------|-------------|
| `provider` | "github" \| "gitlab" | VCS provider |
| `repoOwner` | string | Repository owner |
| `repoName` | string | Repository name |
| `repoUrl` | string | Full URL |
| `repoId` | string? | Provider's repo ID |
| `name` | string | Display name |
| `description` | string? | Project description |
| `topics` | string[]? | Tags/topics |
| `language` | string? | Primary language |
| `stars` | number? | Star count |
| `isFork` | boolean? | Is a fork |
| `parentRepoId` | string? | Parent if fork |
| `status` | string | unclaimed/pending/claimed/archived |
| `ownerType` | string? | individual/community/company |
| `ownerName` | string? | Owner display name |
| `companyType` | string? | for_profit/public_benefit/non_profit |
| `claimedBy` | Id<"users">? | Primary maintainer |
| `claimedAt` | number? | Claim timestamp |
| `verificationMethod` | string? | token/pr/oauth |
| `verificationToken` | string? | Token for file verification |
| `planType` | string | free/paid |
| `isDevMode` | boolean? | Dev mode enabled |
| `platformFeeOptIn` | boolean? | Fee opt-in |
| `maxPayoutPerPeriod` | number? | Payout limit |
| `payoutPeriodDays` | number? | Period length |
| `downstreamAllocationPercent` | number? | Dependency % |
| `busFactor` | number? | Calculated metric |
| `runwayMonths` | number? | Calculated metric |
| `ossRiskScore` | string? | low/medium/high |

**Indexes:** `by_repo`, `by_repo_id`, `by_status`, `by_claimed_by`

### projectMaintainers
Team membership join table.

| Field | Type | Description |
|-------|------|-------------|
| `projectId` | Id<"projects"> | Project |
| `userId` | Id<"users"> | User |
| `role` | string | primary/maintainer/payout_admin |
| `payoutSplitPercent` | number? | Payout share |
| `githubUsername` | string? | GitHub username |
| `githubId` | string? | GitHub user ID |

**Indexes:** `by_project`, `by_user`, `by_project_and_user`

### pendingMaintainers
GitHub collaborators awaiting platform signup.

| Field | Type | Description |
|-------|------|-------------|
| `projectId` | Id<"projects"> | Project |
| `githubUsername` | string | GitHub username |
| `githubId` | string? | GitHub user ID |
| `permission` | string | admin/write |

**Indexes:** `by_project`, `by_github_username`, `by_project_and_github`

---

## Packages Domain

### packages
NPM packages as first-class entities.

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Package name |
| `registry` | string | "npm" |
| `version` | string? | Latest version |
| `linkStatus` | string | unlinked/pending/verified |
| `projectId` | Id<"projects">? | Linked project |
| `linkedAt` | number? | Link timestamp |
| `linkedBy` | Id<"users">? | Who linked |
| `repositoryUrl` | string? | From manifest |
| `repositoryDirectory` | string? | Monorepo path |
| `homepage` | string? | Package homepage |
| `description` | string? | Package description |
| `accumulatedFundsCents` | number? | Pending funds |
| `accumulatedCurrency` | string? | Currency |
| `discoveredAt` | number? | First seen |
| `lastMetadataSync` | number? | Last sync |

**Indexes:** `by_name`, `by_link_status`, `by_project`

### packageFunding
Package contribution tracking.

| Field | Type | Description |
|-------|------|-------------|
| `packageId` | Id<"packages"> | Package |
| `sponsorId` | Id<"users"> | Sponsor |
| `amountCents` | number | Amount |
| `currency` | string | Currency |
| `status` | string | pending/transferred/redistributed |
| `transferTransactionId` | Id<"transactions">? | Transfer ref |

**Indexes:** `by_package`, `by_sponsor`, `by_status`

---

## Funding Domain

### fundingPools
Current balance per project.

| Field | Type | Description |
|-------|------|-------------|
| `projectId` | Id<"projects"> | Project |
| `availableBalance` | number | Ready funds |
| `pendingBalance` | number | In delay |
| `bufferBalance` | number? | Reserve (paid) |
| `totalReceived` | number | Lifetime in |
| `totalPaidOut` | number | Lifetime out |
| `currency` | string | Currency |

**Indexes:** `by_project`

### sponsorships
Recurring and one-time commitments.

| Field | Type | Description |
|-------|------|-------------|
| `sponsorId` | Id<"users"> | Sponsor |
| `projectId` | Id<"projects"> | Project |
| `type` | string | one_time/recurring |
| `amountCents` | number | Amount |
| `currency` | string | Currency |
| `tierId` | Id<"sponsorshipTiers">? | Tier |
| `tierName` | string? | Cached tier name |
| `recurringInterval` | string? | monthly/yearly |
| `platformFeePercent` | number? | Fee % |
| `status` | string | active/paused/cancelled/completed |
| `stripeSubscriptionId` | string? | Stripe ref |

**Indexes:** `by_sponsor`, `by_project`, `by_status`, `by_tier`

### transactions
Immutable audit log.

| Field | Type | Description |
|-------|------|-------------|
| `type` | string | Transaction type |
| `amountCents` | number | Amount |
| `currency` | string | Currency |
| `projectId` | Id<"projects">? | Related project |
| `userId` | Id<"users">? | Related user |
| `sponsorshipId` | Id<"sponsorships">? | Related sponsorship |
| `bountyId` | Id<"bounties">? | Related bounty |
| `fromProjectId` | Id<"projects">? | Source project |
| `toProjectId` | Id<"projects">? | Destination project |
| `stripePaymentIntentId` | string? | Stripe ref |
| `description` | string? | Human description |
| `metadata` | any? | Additional data |
| `createdAt` | number | Timestamp |

**Indexes:** `by_project`, `by_user`, `by_type`, `by_created_at`

### pendingPayouts
Funds in delayed payout period.

| Field | Type | Description |
|-------|------|-------------|
| `projectId` | Id<"projects"> | Project |
| `amountCents` | number | Amount |
| `currency` | string | Currency |
| `claimableAt` | number | When available |
| `status` | string | pending/claimable/claimed/expired |
| `transactionId` | Id<"transactions">? | Source transaction |
| `createdAt` | number | Created timestamp |

**Indexes:** `by_project`, `by_status`, `by_claimable_at`

---

## Features Domain

### bounties

| Field | Type | Description |
|-------|------|-------------|
| `projectId` | Id<"projects"> | Project |
| `createdBy` | Id<"users"> | Creator |
| `targetType` | string | issue/pull_request |
| `targetNumber` | number | GitHub number |
| `targetTitle` | string | Issue/PR title |
| `targetUrl` | string | GitHub URL |
| `amountCents` | number | Reward amount |
| `currency` | string | Currency |
| `description` | string? | Details |
| `status` | string | open/claimed/paid/expired/cancelled |
| `claimedBy` | Id<"users">? | Claimer |
| `claimedAt` | number? | Claim time |
| `expiresAt` | number? | Expiry time |

**Indexes:** `by_project`, `by_target`, `by_status`, `by_created_by`

### sponsorshipTiers

| Field | Type | Description |
|-------|------|-------------|
| `projectId` | Id<"projects"> | Project |
| `name` | string | Tier name |
| `monthlyCostCents` | number | Monthly cost |
| `attentionTokens` | number | Token allocation |
| `expectations` | string[] | Benefits list |
| `sortOrder` | number | Display order |
| `isDefault` | boolean | Platform default |

**Indexes:** `by_project`, `by_project_and_order`

### governanceVotes

| Field | Type | Description |
|-------|------|-------------|
| `projectId` | Id<"projects"> | Project |
| `createdBy` | Id<"users"> | Creator |
| `type` | string | advisory/priority/direction |
| `title` | string | Vote title |
| `description` | string | Vote description |
| `options` | array | Voting options |
| `durationDays` | number | 1-30 |
| `visibility` | string | public/sponsor_only |
| `votingMethod` | string | simple/ranked/quadratic |
| `status` | string | draft/active/closed/archived |
| `results` | array? | Final results |
| `closesAt` | number? | Close timestamp |
| `closedAt` | number? | Actual close |
| `archivedAt` | number? | Archive time |

**Indexes:** `by_project`, `by_project_and_status`, `by_status`, `by_closes_at`

### voteResponses

| Field | Type | Description |
|-------|------|-------------|
| `governanceVoteId` | Id<"governanceVotes"> | Vote |
| `voterId` | Id<"users"> | Voter |
| `optionId` | string? | Selected option |
| `rankedOptions` | string[]? | Ranked choices |
| `tokensSpent` | number | Tokens used |
| `votingPower` | number | Calculated power |

**Indexes:** `by_vote`, `by_voter`, `by_vote_and_voter`

### votes
Attention token signals on issues/PRs.

| Field | Type | Description |
|-------|------|-------------|
| `projectId` | Id<"projects"> | Project |
| `voterId` | Id<"users"> | Voter |
| `targetType` | string | issue/pr/feature/package |
| `targetId` | string | Target identifier |
| `weight` | number | Vote weight |
| `attentionTokensUsed` | number | Tokens spent |

**Indexes:** `by_project`, `by_voter`, `by_target`

---

## Notifications

### notifications

| Field | Type | Description |
|-------|------|-------------|
| `userId` | Id<"users"> | Recipient |
| `type` | string | Notification type |
| `title` | string | Title |
| `message` | string | Body |
| `projectId` | Id<"projects">? | Related project |
| `bountyId` | Id<"bounties">? | Related bounty |
| `transactionId` | Id<"transactions">? | Related transaction |
| `governanceVoteId` | Id<"governanceVotes">? | Related vote |
| `read` | boolean | Read status |
| `readAt` | number? | Read timestamp |
| `createdAt` | number | Created timestamp |

**Indexes:** `by_user`, `by_user_and_read`

**Notification Types:**
- `funds_received`
- `project_claimed`
- `payout_available`
- `bounty_created`
- `bounty_claimed`
- `governance_signal`
- `ownership_change`
- `downstream_allocation`
- `governance_vote_created`
- `governance_vote_closed`
- `tier_modified`
- `maintainer_sync`
- `package_linked`
- `package_discovered`
