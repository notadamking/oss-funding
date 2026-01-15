import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

/**
 * Get funding pool for a project
 */
export const getPoolByProject = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("fundingPools")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .unique();
  },
});

/**
 * Get recent transactions for a project
 */
export const getTransactionsByProject = query({
  args: {
    projectId: v.id("projects"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;
    return await ctx.db
      .query("transactions")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .take(limit);
  },
});

/**
 * Get sponsorships for a project
 */
export const getSponsorshipsByProject = query({
  args: {
    projectId: v.id("projects"),
    activeOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    if (args.activeOnly) {
      return await ctx.db
        .query("sponsorships")
        .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
        .filter((q) => q.eq(q.field("status"), "active"))
        .collect();
    }

    return await ctx.db
      .query("sponsorships")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
  },
});

/**
 * Get sponsorships by sponsor
 */
export const getSponsorshipsBySponsor = query({
  args: {
    sponsorId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const sponsorships = await ctx.db
      .query("sponsorships")
      .withIndex("by_sponsor", (q) => q.eq("sponsorId", args.sponsorId))
      .collect();

    // Enrich with project info
    return Promise.all(
      sponsorships.map(async (s) => ({
        ...s,
        project: await ctx.db.get(s.projectId),
      }))
    );
  },
});

/**
 * Create a one-time sponsorship
 */
export const createOneTimeSponsorship = mutation({
  args: {
    sponsorId: v.id("users"),
    projectId: v.id("projects"),
    amountCents: v.number(),
    currency: v.string(),
    stripePaymentIntentId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const platformFeePercent = 3; // Default 3%

    // Create sponsorship record
    const sponsorshipId = await ctx.db.insert("sponsorships", {
      sponsorId: args.sponsorId,
      projectId: args.projectId,
      type: "one_time",
      amountCents: args.amountCents,
      currency: args.currency,
      platformFeePercent,
      status: "completed",
      startedAt: now,
    });

    // Calculate amounts
    const platformFeeCents = Math.floor(args.amountCents * (platformFeePercent / 100));
    const projectAmountCents = args.amountCents - platformFeeCents;

    // Create transaction for the sponsorship
    await ctx.db.insert("transactions", {
      type: "sponsorship_received",
      amountCents: projectAmountCents,
      currency: args.currency,
      projectId: args.projectId,
      userId: args.sponsorId,
      sponsorshipId,
      stripePaymentIntentId: args.stripePaymentIntentId,
      description: "One-time sponsorship received",
      createdAt: now,
    });

    // Create transaction for platform fee
    if (platformFeeCents > 0) {
      await ctx.db.insert("transactions", {
        type: "platform_fee",
        amountCents: platformFeeCents,
        currency: args.currency,
        projectId: args.projectId,
        userId: args.sponsorId,
        sponsorshipId,
        description: "Platform coordination fee",
        createdAt: now,
      });
    }

    // Get project to check payout delay
    const project = await ctx.db.get(args.projectId);
    // Dev mode: 1 minute delay for testing (per SPEC.md Section 2.7)
    // Production: 7 days delay
    const payoutDelayMs = project?.isDevMode
      ? 60 * 1000 // 1 minute in dev mode
      : 7 * 24 * 60 * 60 * 1000; // 7 days default
    const claimableAt = now + payoutDelayMs;

    // Create pending payout record
    const transactionId = (await ctx.db
      .query("transactions")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .first())!._id;

    await ctx.db.insert("pendingPayouts", {
      projectId: args.projectId,
      amountCents: projectAmountCents,
      currency: args.currency,
      claimableAt,
      transactionId,
      status: "pending",
      createdAt: now,
    });

    // Update funding pool
    const fundingPool = await ctx.db
      .query("fundingPools")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .unique();

    if (fundingPool) {
      await ctx.db.patch(fundingPool._id, {
        pendingBalance: fundingPool.pendingBalance + projectAmountCents,
        totalReceived: fundingPool.totalReceived + projectAmountCents,
        updatedAt: now,
      });
    }

    // Create notification for project maintainers
    if (project) {
      const maintainers = await ctx.db
        .query("projectMaintainers")
        .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
        .collect();

      for (const maintainer of maintainers) {
        await ctx.db.insert("notifications", {
          userId: maintainer.userId,
          type: "funds_received",
          title: "New sponsorship received",
          message: `Your project received a ${(args.amountCents / 100).toFixed(2)} ${args.currency.toUpperCase()} sponsorship`,
          projectId: args.projectId,
          transactionId,
          read: false,
          createdAt: now,
        });
      }
    }

    return sponsorshipId;
  },
});

/**
 * Process pending payouts that have become claimable
 */
export const processPendingPayouts = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // Find all pending payouts that are now claimable
    const pendingPayouts = await ctx.db
      .query("pendingPayouts")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .filter((q) => q.lte(q.field("claimableAt"), now))
      .collect();

    for (const payout of pendingPayouts) {
      // Update payout status
      await ctx.db.patch(payout._id, {
        status: "claimable",
      });

      // Update funding pool
      const fundingPool = await ctx.db
        .query("fundingPools")
        .withIndex("by_project", (q) => q.eq("projectId", payout.projectId))
        .unique();

      if (fundingPool) {
        await ctx.db.patch(fundingPool._id, {
          pendingBalance: fundingPool.pendingBalance - payout.amountCents,
          availableBalance: fundingPool.availableBalance + payout.amountCents,
          updatedAt: now,
        });
      }

      // Notify maintainers
      const maintainers = await ctx.db
        .query("projectMaintainers")
        .withIndex("by_project", (q) => q.eq("projectId", payout.projectId))
        .collect();

      for (const maintainer of maintainers) {
        await ctx.db.insert("notifications", {
          userId: maintainer.userId,
          type: "payout_available",
          title: "Funds available for payout",
          message: `${(payout.amountCents / 100).toFixed(2)} ${payout.currency.toUpperCase()} is now available for payout`,
          projectId: payout.projectId,
          transactionId: payout.transactionId,
          read: false,
          createdAt: now,
        });
      }
    }

    return { processed: pendingPayouts.length };
  },
});
