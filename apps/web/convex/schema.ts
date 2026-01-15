import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  // Include auth tables from convex-auth
  ...authTables,

  // ============================================
  // Projects
  // ============================================

  /**
   * Projects table - open source projects on the platform
   */
  projects: defineTable({
    // Repository information
    provider: v.string(), // "github" | "gitlab"
    repoOwner: v.string(),
    repoName: v.string(),
    repoUrl: v.string(),
    repoId: v.string(), // External repo ID

    // Project metadata
    name: v.string(),
    description: v.optional(v.string()),
    topics: v.optional(v.array(v.string())),
    language: v.optional(v.string()),
    stars: v.optional(v.number()),

    // Fork handling
    isFork: v.boolean(),
    parentRepoId: v.optional(v.string()),

    // Claim status
    status: v.union(
      v.literal("unclaimed"),
      v.literal("pending_verification"),
      v.literal("claimed"),
      v.literal("archived")
    ),
    claimedAt: v.optional(v.number()),
    claimedBy: v.optional(v.id("users")),

    // Verification method used
    verificationMethod: v.optional(v.union(
      v.literal("token"),
      v.literal("pr"),
      v.literal("oauth")
    )),
    verificationToken: v.optional(v.string()),

    // Plan type
    planType: v.union(
      v.literal("free"),
      v.literal("paid")
    ),

    // Platform fee opt-in (for project owners)
    platformFeeOptIn: v.boolean(),

    // Payout configuration (Paid Plan)
    maxPayoutPerPeriod: v.optional(v.number()),
    payoutPeriodDays: v.optional(v.number()),

    // Downstream allocation percentage (Paid Plan)
    downstreamAllocationPercent: v.optional(v.number()),

    // Metrics (cached, updated periodically)
    metrics: v.optional(v.object({
      busFactor: v.number(),
      runwayMonths: v.optional(v.number()),
      ossRiskScore: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
      maintainerActivityScore: v.optional(v.number()),
      dependentCount: v.optional(v.number()),
    })),

    // Timestamps
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_repo", ["provider", "repoOwner", "repoName"])
    .index("by_repo_id", ["provider", "repoId"])
    .index("by_status", ["status"])
    .index("by_claimed_by", ["claimedBy"]),

  /**
   * Project maintainers - join table for project-user relationships
   */
  projectMaintainers: defineTable({
    projectId: v.id("projects"),
    userId: v.id("users"),
    role: v.union(
      v.literal("primary"),
      v.literal("maintainer"),
      v.literal("payout_admin")
    ),
    // Payout split percentage (Paid Plan)
    payoutSplitPercent: v.optional(v.number()),
    addedAt: v.number(),
    addedBy: v.optional(v.id("users")),
  })
    .index("by_project", ["projectId"])
    .index("by_user", ["userId"])
    .index("by_project_and_user", ["projectId", "userId"]),

  /**
   * Project dependencies - tracks upstream/downstream relationships
   */
  projectDependencies: defineTable({
    projectId: v.id("projects"), // The project that depends
    dependencyProjectId: v.optional(v.id("projects")), // If claimed
    // External dependency info (if unclaimed)
    dependencyName: v.string(),
    dependencyVersion: v.optional(v.string()),
    dependencyProvider: v.optional(v.string()),
    dependencyRepoUrl: v.optional(v.string()),
    // Whether this is a direct or transitive dependency
    isDirect: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_project", ["projectId"])
    .index("by_dependency", ["dependencyProjectId"]),

  // ============================================
  // Funding & Sponsorships
  // ============================================

  /**
   * Funding pools - current balance for each project
   */
  fundingPools: defineTable({
    projectId: v.id("projects"),
    // Available balance (claimable)
    availableBalance: v.number(),
    // Pending balance (in delayed payout period)
    pendingBalance: v.number(),
    // Buffer reserve (Paid Plan)
    bufferBalance: v.number(),
    // Total received all time
    totalReceived: v.number(),
    // Total paid out all time
    totalPaidOut: v.number(),
    updatedAt: v.number(),
  })
    .index("by_project", ["projectId"]),

  /**
   * Sponsorships - recurring or one-time sponsorship commitments
   */
  sponsorships: defineTable({
    sponsorId: v.id("users"),
    projectId: v.id("projects"),
    // Sponsorship type
    type: v.union(
      v.literal("one_time"),
      v.literal("recurring")
    ),
    // Amount in cents
    amountCents: v.number(),
    currency: v.string(), // e.g., "usd"
    // Tier assignment (based on amount)
    tierId: v.optional(v.id("sponsorshipTiers")),
    tierName: v.optional(v.string()), // Cached tier name for display
    // Recurring config
    recurringInterval: v.optional(v.union(
      v.literal("monthly"),
      v.literal("yearly")
    )),
    // Platform fee
    platformFeePercent: v.number(), // 3% default
    // Status
    status: v.union(
      v.literal("active"),
      v.literal("paused"),
      v.literal("cancelled"),
      v.literal("completed")
    ),
    // Stripe subscription ID (if recurring)
    stripeSubscriptionId: v.optional(v.string()),
    // Timestamps
    startedAt: v.number(),
    cancelledAt: v.optional(v.number()),
    nextPaymentAt: v.optional(v.number()),
  })
    .index("by_sponsor", ["sponsorId"])
    .index("by_project", ["projectId"])
    .index("by_status", ["status"])
    .index("by_tier", ["tierId"]),

  /**
   * Transactions - immutable audit log of all fund movements
   */
  transactions: defineTable({
    // Transaction type
    type: v.union(
      v.literal("sponsorship_received"),
      v.literal("payout_initiated"),
      v.literal("payout_completed"),
      v.literal("downstream_allocation"),
      v.literal("bounty_funded"),
      v.literal("bounty_paid"),
      v.literal("refund"),
      v.literal("platform_fee")
    ),
    // Amount in cents
    amountCents: v.number(),
    currency: v.string(),
    // Related entities
    projectId: v.optional(v.id("projects")),
    userId: v.optional(v.id("users")),
    sponsorshipId: v.optional(v.id("sponsorships")),
    bountyId: v.optional(v.id("bounties")),
    // Source/destination for transfers
    fromProjectId: v.optional(v.id("projects")),
    toProjectId: v.optional(v.id("projects")),
    // Stripe payment intent ID
    stripePaymentIntentId: v.optional(v.string()),
    // Description
    description: v.optional(v.string()),
    // Metadata
    metadata: v.optional(v.any()),
    // Timestamp
    createdAt: v.number(),
  })
    .index("by_project", ["projectId"])
    .index("by_user", ["userId"])
    .index("by_type", ["type"])
    .index("by_created_at", ["createdAt"]),

  /**
   * Pending payouts - funds waiting for delayed payout period
   */
  pendingPayouts: defineTable({
    projectId: v.id("projects"),
    amountCents: v.number(),
    currency: v.string(),
    // When the funds become claimable
    claimableAt: v.number(),
    // Related transaction
    transactionId: v.id("transactions"),
    // Status
    status: v.union(
      v.literal("pending"),
      v.literal("claimable"),
      v.literal("claimed"),
      v.literal("expired")
    ),
    createdAt: v.number(),
  })
    .index("by_project", ["projectId"])
    .index("by_status", ["status"])
    .index("by_claimable_at", ["claimableAt"]),

  // ============================================
  // Bounties
  // ============================================

  /**
   * Bounties - rewards for issues and PRs
   */
  bounties: defineTable({
    projectId: v.id("projects"),
    createdBy: v.id("users"), // Sponsor who created the bounty
    // Issue or PR info
    targetType: v.union(
      v.literal("issue"),
      v.literal("pull_request")
    ),
    targetNumber: v.number(), // Issue/PR number
    targetTitle: v.string(),
    targetUrl: v.string(),
    // Bounty details
    amountCents: v.number(),
    currency: v.string(),
    description: v.optional(v.string()),
    // Status
    status: v.union(
      v.literal("open"),
      v.literal("claimed"),
      v.literal("paid"),
      v.literal("expired"),
      v.literal("cancelled")
    ),
    // Who claimed/completed it
    claimedBy: v.optional(v.id("users")),
    claimedAt: v.optional(v.number()),
    // Expiry
    expiresAt: v.optional(v.number()),
    // Timestamps
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_project", ["projectId"])
    .index("by_target", ["projectId", "targetType", "targetNumber"])
    .index("by_status", ["status"])
    .index("by_created_by", ["createdBy"]),

  // ============================================
  // Sponsorship Tiers
  // ============================================

  /**
   * Sponsorship tiers - configurable funding levels per project
   * Per SPEC.md Section 4.2
   */
  sponsorshipTiers: defineTable({
    projectId: v.id("projects"),
    // Tier details
    name: v.string(), // e.g., "Supporter", "Bronze", "Silver", "Gold", "Platinum"
    monthlyCostCents: v.number(), // Cost in cents
    attentionTokens: v.number(), // Tokens allocated monthly
    // Soft expectations (not contractual obligations)
    expectations: v.array(v.string()),
    // Display order
    sortOrder: v.number(),
    // Whether this is a platform default tier
    isDefault: v.boolean(),
    // Timestamps
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_project", ["projectId"])
    .index("by_project_and_order", ["projectId", "sortOrder"]),

  // ============================================
  // Governance & Voting
  // ============================================

  /**
   * Governance votes - polls created by project owners
   * Per SPEC.md Section 4.8
   */
  governanceVotes: defineTable({
    projectId: v.id("projects"),
    createdBy: v.id("users"), // Must be project owner
    // Vote configuration
    type: v.union(
      v.literal("advisory_poll"), // Non-binding signal gathering
      v.literal("priority_vote"), // Rank issues/features by priority
      v.literal("direction_vote") // Choose between strategic options
    ),
    title: v.string(),
    description: v.string(),
    // Options (2-10)
    options: v.array(v.object({
      id: v.string(),
      label: v.string(),
      description: v.optional(v.string()),
    })),
    // Duration
    durationDays: v.number(), // Default 7, max 30
    // Visibility
    visibility: v.union(
      v.literal("public"), // All can see results
      v.literal("sponsor_only") // Only sponsors see results
    ),
    // Voting method
    votingMethod: v.union(
      v.literal("simple_majority"),
      v.literal("ranked_choice"),
      v.literal("quadratic")
    ),
    // Status
    status: v.union(
      v.literal("draft"), // Not yet visible
      v.literal("active"), // Open for voting
      v.literal("closed"), // Voting ended
      v.literal("archived") // Historical
    ),
    // Results (populated when closed)
    results: v.optional(v.array(v.object({
      optionId: v.string(),
      totalVotingPower: v.number(),
      voteCount: v.number(),
    }))),
    // Timestamps
    createdAt: v.number(),
    closesAt: v.number(), // When voting ends
    closedAt: v.optional(v.number()), // When actually closed
    archivedAt: v.optional(v.number()),
  })
    .index("by_project", ["projectId"])
    .index("by_project_and_status", ["projectId", "status"])
    .index("by_status", ["status"])
    .index("by_closes_at", ["closesAt"]),

  /**
   * Vote responses - individual sponsor votes on governance polls
   */
  voteResponses: defineTable({
    governanceVoteId: v.id("governanceVotes"),
    voterId: v.id("users"),
    // For simple/quadratic voting
    optionId: v.optional(v.string()),
    // For ranked choice voting
    rankedOptions: v.optional(v.array(v.string())),
    // Tokens spent on this vote
    tokensSpent: v.number(),
    // Calculated voting power (sqrt for quadratic)
    votingPower: v.number(),
    createdAt: v.number(),
  })
    .index("by_vote", ["governanceVoteId"])
    .index("by_voter", ["voterId"])
    .index("by_vote_and_voter", ["governanceVoteId", "voterId"]),

  /**
   * Votes - quadratic voting on issues/PRs (attention token signals)
   */
  votes: defineTable({
    projectId: v.id("projects"),
    voterId: v.id("users"),
    // What is being voted on
    targetType: v.union(
      v.literal("issue"),
      v.literal("pull_request"),
      v.literal("feature_request"),
      v.literal("package") // Added for package-level tokens
    ),
    targetId: v.string(), // External ID or internal ID
    // Vote weight (quadratic based on contribution)
    weight: v.number(),
    // Attention tokens spent
    attentionTokensUsed: v.number(),
    createdAt: v.number(),
  })
    .index("by_project", ["projectId"])
    .index("by_voter", ["voterId"])
    .index("by_target", ["projectId", "targetType", "targetId"]),

  // ============================================
  // OAuth Credentials
  // ============================================

  /**
   * GitHub credentials - stores OAuth tokens for API access
   * Used for OAuth verification of project ownership
   */
  githubCredentials: defineTable({
    userId: v.id("users"),
    accessToken: v.string(),
    // GitHub username for display/caching
    githubUsername: v.optional(v.string()),
    // Token metadata
    scope: v.optional(v.string()),
    tokenType: v.optional(v.string()),
    // Timestamps
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"]),

  // ============================================
  // Notifications
  // ============================================

  /**
   * Notifications - user notifications
   */
  notifications: defineTable({
    userId: v.id("users"),
    type: v.union(
      v.literal("funds_received"),
      v.literal("project_claimed"),
      v.literal("payout_available"),
      v.literal("bounty_created"),
      v.literal("bounty_claimed"),
      v.literal("governance_signal"),
      v.literal("ownership_change"),
      v.literal("downstream_allocation"),
      // New notification types per SPEC.md
      v.literal("governance_vote_created"),
      v.literal("governance_vote_closed"),
      v.literal("tier_modified"),
      v.literal("maintainer_sync"),
      v.literal("package_linked"),
      v.literal("package_discovered")
    ),
    title: v.string(),
    message: v.string(),
    // Related entities
    projectId: v.optional(v.id("projects")),
    bountyId: v.optional(v.id("bounties")),
    transactionId: v.optional(v.id("transactions")),
    governanceVoteId: v.optional(v.id("governanceVotes")),
    // Read status
    read: v.boolean(),
    readAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_read", ["userId", "read"]),
});
