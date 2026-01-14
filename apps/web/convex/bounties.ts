import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

/**
 * List all open bounties across all projects
 */
export const listOpen = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    const bounties = await ctx.db
      .query("bounties")
      .withIndex("by_status", (q) => q.eq("status", "open"))
      .order("desc")
      .take(limit);

    // Enrich with project info
    return Promise.all(
      bounties.map(async (b) => ({
        ...b,
        project: await ctx.db.get(b.projectId),
      }))
    );
  },
});

/**
 * Get bounties for a project
 */
export const getByProject = query({
  args: {
    projectId: v.id("projects"),
    status: v.optional(
      v.union(
        v.literal("open"),
        v.literal("claimed"),
        v.literal("paid"),
        v.literal("expired"),
        v.literal("cancelled")
      )
    ),
  },
  handler: async (ctx, args) => {
    if (args.status) {
      return await ctx.db
        .query("bounties")
        .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
        .filter((q) => q.eq(q.field("status"), args.status))
        .collect();
    }

    return await ctx.db
      .query("bounties")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
  },
});

/**
 * Get bounty by issue/PR number
 */
export const getByTarget = query({
  args: {
    projectId: v.id("projects"),
    targetType: v.union(v.literal("issue"), v.literal("pull_request")),
    targetNumber: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("bounties")
      .withIndex("by_target", (q) =>
        q
          .eq("projectId", args.projectId)
          .eq("targetType", args.targetType)
          .eq("targetNumber", args.targetNumber)
      )
      .collect();
  },
});

/**
 * Get bounties created by a sponsor
 */
export const getBySponsor = query({
  args: {
    sponsorId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const bounties = await ctx.db
      .query("bounties")
      .withIndex("by_created_by", (q) => q.eq("createdBy", args.sponsorId))
      .collect();

    // Enrich with project info
    return Promise.all(
      bounties.map(async (b) => ({
        ...b,
        project: await ctx.db.get(b.projectId),
      }))
    );
  },
});

/**
 * Create a new bounty
 */
export const create = mutation({
  args: {
    projectId: v.id("projects"),
    createdBy: v.id("users"),
    targetType: v.union(v.literal("issue"), v.literal("pull_request")),
    targetNumber: v.number(),
    targetTitle: v.string(),
    targetUrl: v.string(),
    amountCents: v.number(),
    currency: v.string(),
    description: v.optional(v.string()),
    expiresAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Check if bounty already exists for this target
    const existing = await ctx.db
      .query("bounties")
      .withIndex("by_target", (q) =>
        q
          .eq("projectId", args.projectId)
          .eq("targetType", args.targetType)
          .eq("targetNumber", args.targetNumber)
      )
      .filter((q) => q.eq(q.field("status"), "open"))
      .first();

    if (existing) {
      throw new Error("An open bounty already exists for this target");
    }

    const bountyId = await ctx.db.insert("bounties", {
      projectId: args.projectId,
      createdBy: args.createdBy,
      targetType: args.targetType,
      targetNumber: args.targetNumber,
      targetTitle: args.targetTitle,
      targetUrl: args.targetUrl,
      amountCents: args.amountCents,
      currency: args.currency,
      description: args.description,
      status: "open",
      expiresAt: args.expiresAt,
      createdAt: now,
      updatedAt: now,
    });

    // Create transaction for bounty funding
    await ctx.db.insert("transactions", {
      type: "bounty_funded",
      amountCents: args.amountCents,
      currency: args.currency,
      projectId: args.projectId,
      userId: args.createdBy,
      bountyId,
      description: `Bounty created for ${args.targetType} #${args.targetNumber}`,
      createdAt: now,
    });

    // Notify project maintainers
    const maintainers = await ctx.db
      .query("projectMaintainers")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    for (const maintainer of maintainers) {
      await ctx.db.insert("notifications", {
        userId: maintainer.userId,
        type: "bounty_created",
        title: "New bounty created",
        message: `A ${(args.amountCents / 100).toFixed(2)} ${args.currency.toUpperCase()} bounty was created for ${args.targetType} #${args.targetNumber}`,
        projectId: args.projectId,
        bountyId,
        read: false,
        createdAt: now,
      });
    }

    return bountyId;
  },
});

/**
 * Claim a bounty (when PR is merged or issue is closed)
 */
export const claim = mutation({
  args: {
    bountyId: v.id("bounties"),
    claimedBy: v.id("users"),
  },
  handler: async (ctx, args) => {
    const bounty = await ctx.db.get(args.bountyId);
    if (!bounty) {
      throw new Error("Bounty not found");
    }

    if (bounty.status !== "open") {
      throw new Error("Bounty is not open");
    }

    const now = Date.now();

    await ctx.db.patch(args.bountyId, {
      status: "claimed",
      claimedBy: args.claimedBy,
      claimedAt: now,
      updatedAt: now,
    });

    // Notify sponsor
    await ctx.db.insert("notifications", {
      userId: bounty.createdBy,
      type: "bounty_claimed",
      title: "Bounty claimed",
      message: `Your bounty for ${bounty.targetType} #${bounty.targetNumber} has been claimed`,
      projectId: bounty.projectId,
      bountyId: args.bountyId,
      read: false,
      createdAt: now,
    });

    return { success: true };
  },
});

/**
 * Pay out a claimed bounty
 */
export const payout = mutation({
  args: {
    bountyId: v.id("bounties"),
  },
  handler: async (ctx, args) => {
    const bounty = await ctx.db.get(args.bountyId);
    if (!bounty) {
      throw new Error("Bounty not found");
    }

    if (bounty.status !== "claimed") {
      throw new Error("Bounty is not claimed");
    }

    if (!bounty.claimedBy) {
      throw new Error("No claimant for bounty");
    }

    const now = Date.now();

    await ctx.db.patch(args.bountyId, {
      status: "paid",
      updatedAt: now,
    });

    // Create payout transaction
    await ctx.db.insert("transactions", {
      type: "bounty_paid",
      amountCents: bounty.amountCents,
      currency: bounty.currency,
      projectId: bounty.projectId,
      userId: bounty.claimedBy,
      bountyId: args.bountyId,
      description: `Bounty paid for ${bounty.targetType} #${bounty.targetNumber}`,
      createdAt: now,
    });

    return { success: true };
  },
});

/**
 * Cancel an open bounty
 */
export const cancel = mutation({
  args: {
    bountyId: v.id("bounties"),
  },
  handler: async (ctx, args) => {
    const bounty = await ctx.db.get(args.bountyId);
    if (!bounty) {
      throw new Error("Bounty not found");
    }

    if (bounty.status !== "open") {
      throw new Error("Can only cancel open bounties");
    }

    const now = Date.now();

    await ctx.db.patch(args.bountyId, {
      status: "cancelled",
      updatedAt: now,
    });

    // Create refund transaction
    await ctx.db.insert("transactions", {
      type: "refund",
      amountCents: bounty.amountCents,
      currency: bounty.currency,
      projectId: bounty.projectId,
      userId: bounty.createdBy,
      bountyId: args.bountyId,
      description: `Bounty cancelled and refunded for ${bounty.targetType} #${bounty.targetNumber}`,
      createdAt: now,
    });

    return { success: true };
  },
});
