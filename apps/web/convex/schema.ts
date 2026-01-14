import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({

  // ============================================
  // Users & Authentication
  // ============================================

  /**
   * Users table - stores all platform users
   * Can have multiple roles: maintainer, sponsor, admin
   */
  users: defineTable({
    // External identity (from OAuth)
    externalId: v.string(), // e.g., GitHub user ID
    provider: v.string(), // "github" | "gitlab"

    // Profile information
    email: v.string(),
    name: v.string(),
    avatarUrl: v.optional(v.string()),
    username: v.string(), // GitHub/GitLab username

    // Platform roles
    roles: v.array(v.union(
      v.literal("maintainer"),
      v.literal("sponsor"),
      v.literal("admin")
    )),

    // Sponsor tier (if sponsor role)
    sponsorTier: v.optional(v.union(
      v.literal("free"),
      v.literal("paid")
    )),

    // Attention tokens (reset monthly)
    attentionTokens: v.optional(v.number()),
    attentionTokensResetAt: v.optional(v.number()), // timestamp

    // Settings
    notificationPreferences: v.optional(v.object({
      email: v.boolean(),
      inApp: v.boolean(),
    })),

    // Timestamps
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_external_id", ["provider", "externalId"])
    .index("by_email", ["email"])
    .index("by_username", ["username"]),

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
    .index("by_status", ["status"]),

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
  // Governance & Voting
  // ============================================

  /**
   * Votes - quadratic voting on issues/PRs
   */
  votes: defineTable({
    projectId: v.id("projects"),
    voterId: v.id("users"),
    // What is being voted on
    targetType: v.union(
      v.literal("issue"),
      v.literal("pull_request"),
      v.literal("feature_request")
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
      v.literal("downstream_allocation")
    ),
    title: v.string(),
    message: v.string(),
    // Related entities
    projectId: v.optional(v.id("projects")),
    bountyId: v.optional(v.id("bounties")),
    transactionId: v.optional(v.id("transactions")),
    // Read status
    read: v.boolean(),
    readAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_read", ["userId", "read"]),
});
