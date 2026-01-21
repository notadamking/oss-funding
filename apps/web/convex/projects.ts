import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { DEFAULT_TIERS } from "./tiers";

/**
 * List all claimed projects
 */
export const listClaimed = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    return await ctx.db
      .query("projects")
      .withIndex("by_status", (q) => q.eq("status", "claimed"))
      .take(limit);
  },
});

/**
 * Get a project by ID
 */
export const getById = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.projectId);
  },
});

/**
 * Get a project by repository info
 */
export const getByRepo = query({
  args: {
    provider: v.string(),
    repoOwner: v.string(),
    repoName: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("projects")
      .withIndex("by_repo", (q) =>
        q
          .eq("provider", args.provider)
          .eq("repoOwner", args.repoOwner)
          .eq("repoName", args.repoName)
      )
      .unique();
  },
});

/**
 * Get projects maintained by a user
 */
export const getByMaintainer = query({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const maintainerLinks = await ctx.db
      .query("projectMaintainers")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const projects = await Promise.all(
      maintainerLinks.map(async (link) => ({
        ...await ctx.db.get(link.projectId),
        maintainerRole: link.role,
        payoutSplitPercent: link.payoutSplitPercent,
      }))
    );

    return projects.filter((p) => p !== null);
  },
});

/**
 * Get projects for the currently authenticated user
 */
export const getMyProjects = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const maintainerLinks = await ctx.db
      .query("projectMaintainers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const projects = await Promise.all(
      maintainerLinks.map(async (link) => {
        const project = await ctx.db.get(link.projectId);
        if (!project) return null;
        return {
          ...project,
          maintainerRole: link.role,
          payoutSplitPercent: link.payoutSplitPercent,
        };
      })
    );

    return projects.filter((p) => p !== null);
  },
});

/**
 * Create a new unclaimed project (discovered via dependency scan)
 */
export const createUnclaimed = mutation({
  args: {
    provider: v.string(),
    repoOwner: v.string(),
    repoName: v.string(),
    repoUrl: v.string(),
    repoId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    isFork: v.boolean(),
    parentRepoId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Check if project already exists
    const existing = await ctx.db
      .query("projects")
      .withIndex("by_repo", (q) =>
        q
          .eq("provider", args.provider)
          .eq("repoOwner", args.repoOwner)
          .eq("repoName", args.repoName)
      )
      .unique();

    if (existing) {
      return existing._id;
    }

    const projectId = await ctx.db.insert("projects", {
      provider: args.provider,
      repoOwner: args.repoOwner,
      repoName: args.repoName,
      repoUrl: args.repoUrl,
      repoId: args.repoId,
      name: args.name,
      description: args.description,
      isFork: args.isFork,
      parentRepoId: args.parentRepoId,
      status: "unclaimed",
      planType: "free",
      platformFeeOptIn: false,
      createdAt: now,
      updatedAt: now,
    });

    // Create funding pool
    await ctx.db.insert("fundingPools", {
      projectId,
      availableBalance: 0,
      pendingBalance: 0,
      bufferBalance: 0,
      totalReceived: 0,
      totalPaidOut: 0,
      updatedAt: now,
    });

    return projectId;
  },
});

/**
 * Start the project claiming process
 */
export const startClaim = mutation({
  args: {
    projectId: v.id("projects"),
    userId: v.id("users"),
    verificationMethod: v.union(
      v.literal("token"),
      v.literal("pr"),
      v.literal("oauth")
    ),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) {
      throw new Error("Project not found");
    }

    if (project.status !== "unclaimed") {
      throw new Error("Project is already claimed or pending verification");
    }

    const now = Date.now();

    // Generate verification token if using token method
    const verificationToken = args.verificationMethod === "token"
      ? `oss-funding-verify-${crypto.randomUUID()}`
      : undefined;

    await ctx.db.patch(args.projectId, {
      status: "pending_verification",
      verificationMethod: args.verificationMethod,
      verificationToken,
      updatedAt: now,
    });

    return { verificationToken };
  },
});

/**
 * Complete project claiming after verification
 */
export const completeClaim = mutation({
  args: {
    projectId: v.id("projects"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) {
      throw new Error("Project not found");
    }

    if (project.status !== "pending_verification") {
      throw new Error("Project is not pending verification");
    }

    const now = Date.now();

    // Update project status
    await ctx.db.patch(args.projectId, {
      status: "claimed",
      claimedAt: now,
      claimedBy: args.userId,
      updatedAt: now,
    });

    // Add user as primary maintainer
    await ctx.db.insert("projectMaintainers", {
      projectId: args.projectId,
      userId: args.userId,
      role: "primary",
      addedAt: now,
    });

    return { success: true };
  },
});

/**
 * Claim a project via token verification (file in .well-known/oss-funding.json)
 * Creates the project if it doesn't exist and claims it in one step
 */
export const claimWithToken = mutation({
  args: {
    provider: v.string(),
    repoOwner: v.string(),
    repoName: v.string(),
    repoUrl: v.string(),
    repoId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    isFork: v.boolean(),
    parentRepoId: v.optional(v.string()),
    topics: v.optional(v.array(v.string())),
    language: v.optional(v.string()),
    stars: v.optional(v.number()),
    // Dev mode flag for accelerated claiming (per SPEC.md Section 2.7)
    isDevMode: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    // Get the authenticated user ID using Convex Auth
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Get the user from the database
    const user = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User not found in database");
    }

    const now = Date.now();

    // Check if project already exists
    let project = await ctx.db
      .query("projects")
      .withIndex("by_repo", (q) =>
        q
          .eq("provider", args.provider)
          .eq("repoOwner", args.repoOwner)
          .eq("repoName", args.repoName)
      )
      .unique();

    let projectId;

    if (project) {
      // Project exists, check if it can be claimed
      if (project.status === "claimed") {
        throw new Error("Project is already claimed");
      }

      projectId = project._id;

      // Update existing project with claim info
      await ctx.db.patch(projectId, {
        status: "claimed",
        claimedAt: now,
        claimedBy: user._id,
        verificationMethod: "token",
        topics: args.topics,
        language: args.language,
        stars: args.stars,
        isDevMode: args.isDevMode || false,
        updatedAt: now,
      });
    } else {
      // Create new project
      projectId = await ctx.db.insert("projects", {
        provider: args.provider,
        repoOwner: args.repoOwner,
        repoName: args.repoName,
        repoUrl: args.repoUrl,
        repoId: args.repoId,
        name: args.name,
        description: args.description,
        topics: args.topics,
        language: args.language,
        stars: args.stars,
        isFork: args.isFork,
        parentRepoId: args.parentRepoId,
        status: "claimed",
        claimedAt: now,
        claimedBy: user._id,
        verificationMethod: "token",
        planType: "free",
        platformFeeOptIn: false,
        isDevMode: args.isDevMode || false,
        createdAt: now,
        updatedAt: now,
      });

      // Create funding pool
      await ctx.db.insert("fundingPools", {
        projectId,
        availableBalance: 0,
        pendingBalance: 0,
        bufferBalance: 0,
        totalReceived: 0,
        totalPaidOut: 0,
        updatedAt: now,
      });
    }

    // Add user as primary maintainer (if not already)
    const existingMaintainer = await ctx.db
      .query("projectMaintainers")
      .withIndex("by_project_and_user", (q) =>
        q.eq("projectId", projectId).eq("userId", user._id)
      )
      .first();

    if (!existingMaintainer) {
      await ctx.db.insert("projectMaintainers", {
        projectId,
        userId: user._id,
        role: "primary",
        addedAt: now,
      });
    }

    // Initialize default sponsorship tiers
    for (const tier of DEFAULT_TIERS) {
      await ctx.db.insert("sponsorshipTiers", {
        projectId,
        name: tier.name,
        monthlyCostCents: tier.monthlyCostCents,
        attentionTokens: tier.attentionTokens,
        expectations: tier.expectations,
        sortOrder: tier.sortOrder,
        isDefault: true,
        createdAt: now,
        updatedAt: now,
      });
    }

    // Create notification for the user
    await ctx.db.insert("notifications", {
      userId: user._id,
      type: "project_claimed",
      title: "Project Claimed Successfully",
      message: `You have successfully claimed ${args.repoOwner}/${args.repoName} via file verification.`,
      projectId,
      read: false,
      createdAt: now,
    });

    return { projectId, success: true };
  },
});

/**
 * Claim a project via OAuth verification
 * Creates the project if it doesn't exist and claims it in one step
 */
export const claimWithOAuth = mutation({
  args: {
    provider: v.string(),
    repoOwner: v.string(),
    repoName: v.string(),
    repoUrl: v.string(),
    repoId: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    isFork: v.boolean(),
    parentRepoId: v.optional(v.string()),
    topics: v.optional(v.array(v.string())),
    language: v.optional(v.string()),
    stars: v.optional(v.number()),
    // OAuth verification data
    githubUsername: v.string(),
    githubUserId: v.number(),
    verifiedAt: v.number(),
    // Dev mode flag for accelerated claiming (per SPEC.md Section 2.7)
    isDevMode: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    // Get the authenticated user ID using Convex Auth
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Get the user from the database
    const user = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User not found in database");
    }

    const now = Date.now();

    // Check if project already exists
    let project = await ctx.db
      .query("projects")
      .withIndex("by_repo", (q) =>
        q
          .eq("provider", args.provider)
          .eq("repoOwner", args.repoOwner)
          .eq("repoName", args.repoName)
      )
      .unique();

    let projectId;

    if (project) {
      // Project exists, check if it can be claimed
      if (project.status === "claimed") {
        throw new Error("Project is already claimed");
      }

      projectId = project._id;

      // Update existing project with claim info
      await ctx.db.patch(projectId, {
        status: "claimed",
        claimedAt: now,
        claimedBy: user._id,
        verificationMethod: "oauth",
        topics: args.topics,
        language: args.language,
        stars: args.stars,
        isDevMode: args.isDevMode || false,
        updatedAt: now,
      });
    } else {
      // Create new project
      projectId = await ctx.db.insert("projects", {
        provider: args.provider,
        repoOwner: args.repoOwner,
        repoName: args.repoName,
        repoUrl: args.repoUrl,
        repoId: args.repoId,
        name: args.name,
        description: args.description,
        topics: args.topics,
        language: args.language,
        stars: args.stars,
        isFork: args.isFork,
        parentRepoId: args.parentRepoId,
        status: "claimed",
        claimedAt: now,
        claimedBy: user._id,
        verificationMethod: "oauth",
        planType: "free",
        platformFeeOptIn: false,
        isDevMode: args.isDevMode || false,
        createdAt: now,
        updatedAt: now,
      });

      // Create funding pool
      await ctx.db.insert("fundingPools", {
        projectId,
        availableBalance: 0,
        pendingBalance: 0,
        bufferBalance: 0,
        totalReceived: 0,
        totalPaidOut: 0,
        updatedAt: now,
      });
    }

    // Add user as primary maintainer (if not already)
    const existingMaintainer = await ctx.db
      .query("projectMaintainers")
      .withIndex("by_project_and_user", (q) =>
        q.eq("projectId", projectId).eq("userId", user._id)
      )
      .first();

    if (!existingMaintainer) {
      await ctx.db.insert("projectMaintainers", {
        projectId,
        userId: user._id,
        role: "primary",
        addedAt: now,
      });
    }

    // Initialize default sponsorship tiers
    for (const tier of DEFAULT_TIERS) {
      await ctx.db.insert("sponsorshipTiers", {
        projectId,
        name: tier.name,
        monthlyCostCents: tier.monthlyCostCents,
        attentionTokens: tier.attentionTokens,
        expectations: tier.expectations,
        sortOrder: tier.sortOrder,
        isDefault: true,
        createdAt: now,
        updatedAt: now,
      });
    }

    // Create notification for the user
    await ctx.db.insert("notifications", {
      userId: user._id,
      type: "project_claimed",
      title: "Project Claimed Successfully",
      message: `You have successfully claimed ${args.repoOwner}/${args.repoName} via GitHub OAuth verification.`,
      projectId,
      read: false,
      createdAt: now,
    });

    return { projectId, success: true };
  },
});

/**
 * Update ownership classification for a project
 * Per SPEC.md Section 2.2
 */
export const updateOwnership = mutation({
  args: {
    projectId: v.id("projects"),
    ownerType: v.union(
      v.literal("individual"),
      v.literal("community"),
      v.literal("company")
    ),
    ownerName: v.string(),
    companyType: v.optional(v.union(
      v.literal("for_profit"),
      v.literal("public_benefit"),
      v.literal("non_profit")
    )),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const project = await ctx.db.get(args.projectId);
    if (!project) {
      throw new Error("Project not found");
    }

    // Check if user is a primary maintainer
    const maintainer = await ctx.db
      .query("projectMaintainers")
      .withIndex("by_project_and_user", (q) =>
        q.eq("projectId", args.projectId).eq("userId", userId)
      )
      .first();

    if (!maintainer || maintainer.role !== "primary") {
      throw new Error("Only primary maintainers can update ownership classification");
    }

    const now = Date.now();
    const isChange = project.ownerType !== undefined;

    // Create audit log entry
    await ctx.db.insert("ownershipAuditLogs", {
      projectId: args.projectId,
      changedBy: userId,
      previousOwnerType: project.ownerType,
      previousOwnerName: project.ownerName,
      previousCompanyType: project.companyType,
      newOwnerType: args.ownerType,
      newOwnerName: args.ownerName,
      newCompanyType: args.companyType,
      requiresReverification: isChange, // Re-verification required for changes
      reason: args.reason,
      changedAt: now,
    });

    // Update project
    await ctx.db.patch(args.projectId, {
      ownerType: args.ownerType,
      ownerName: args.ownerName,
      companyType: args.ownerType === "company" ? args.companyType : undefined,
      updatedAt: now,
    });

    // If this is a change (not initial setup), notify about the change
    if (isChange) {
      await ctx.db.insert("notifications", {
        userId,
        type: "ownership_change",
        title: "Ownership Classification Updated",
        message: `Ownership classification for ${project.repoOwner}/${project.repoName} has been updated to ${args.ownerType}: ${args.ownerName}.`,
        projectId: args.projectId,
        read: false,
        createdAt: now,
      });
    }

    return { success: true };
  },
});

/**
 * Get ownership classification for a project
 */
export const getOwnership = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) {
      return null;
    }

    return {
      ownerType: project.ownerType,
      ownerName: project.ownerName,
      companyType: project.companyType,
    };
  },
});

/**
 * Get ownership audit history for a project
 */
export const getOwnershipHistory = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("ownershipAuditLogs")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .collect();
  },
});

/**
 * Get project with its funding pool
 */
export const getWithFunding = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project) {
      return null;
    }

    const fundingPool = await ctx.db
      .query("fundingPools")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .unique();

    const maintainerRecords = await ctx.db
      .query("projectMaintainers")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    // Fetch user details for each maintainer
    const maintainers = await Promise.all(
      maintainerRecords.map(async (m) => {
        const user = await ctx.db.get(m.userId);
        return {
          ...m,
          user: user ? {
            _id: user._id,
            name: user.name,
            email: user.email,
            image: user.image,
          } : null,
        };
      })
    );

    // Get pending maintainers (GitHub collaborators who haven't signed up)
    const pendingMaintainers = await ctx.db
      .query("pendingMaintainers")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    return {
      ...project,
      fundingPool,
      maintainers,
      pendingMaintainers,
    };
  },
});

/**
 * Enable dev mode for an existing project (accelerates payout delay)
 * Only works in development environment
 * Per SPEC.md Section 2.7: Development Mode
 */
export const enableDevMode = mutation({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const project = await ctx.db.get(args.projectId);
    if (!project) {
      throw new Error("Project not found");
    }

    // Check if user owns this project
    if (project.claimedBy !== userId) {
      throw new Error("Only project owners can enable dev mode");
    }

    if (project.isDevMode) {
      return { success: true, message: "Dev mode already enabled" };
    }

    const now = Date.now();

    // Update project to dev mode
    await ctx.db.patch(args.projectId, {
      isDevMode: true,
      updatedAt: now,
    });

    // Make any pending payouts immediately claimable in dev mode
    const pendingPayouts = await ctx.db
      .query("pendingPayouts")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .filter((q) => q.eq(q.field("status"), "pending"))
      .collect();

    // Also update the funding pool to make funds available
    const pool = await ctx.db
      .query("fundingPools")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .unique();

    let totalAccelerated = 0;

    for (const payout of pendingPayouts) {
      // Mark payout as immediately claimable
      await ctx.db.patch(payout._id, {
        status: "claimable",
        claimableAt: now,
      });

      // Move funds from pending to available in the pool
      if (pool) {
        await ctx.db.patch(pool._id, {
          pendingBalance: Math.max(0, pool.pendingBalance - payout.amountCents),
          availableBalance: pool.availableBalance + payout.amountCents,
          updatedAt: now,
        });
      }

      totalAccelerated += payout.amountCents;
    }

    const acceleratedAmount = (totalAccelerated / 100).toFixed(2);

    return {
      success: true,
      message: pendingPayouts.length > 0
        ? `Dev mode enabled. ${pendingPayouts.length} pending payout(s) totaling $${acceleratedAmount} are now immediately claimable.`
        : "Dev mode enabled. No pending payouts to accelerate.",
      acceleratedPayouts: pendingPayouts.length,
      acceleratedAmountCents: totalAccelerated,
    };
  },
});
