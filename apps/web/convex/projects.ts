import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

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

    const maintainers = await ctx.db
      .query("projectMaintainers")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    return {
      ...project,
      fundingPool,
      maintainers,
    };
  },
});
