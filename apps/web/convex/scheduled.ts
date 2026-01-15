import { mutation, query, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

/**
 * Scheduled Functions for Fund Lifecycle Management
 *
 * These functions handle:
 * - Processing pending payouts after holding period
 * - Unclaimed funds reminders (90 days)
 * - Unclaimed funds redirect option (180 days)
 * - Unclaimed funds refund (365 days)
 */

/**
 * Process pending payouts that have passed their holding period
 * Should be run every hour via Convex cron
 */
export const processPendingPayouts = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // Find all pending payouts that are now claimable
    const pendingPayouts = await ctx.db
      .query("pendingPayouts")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .collect();

    const claimablePayouts = pendingPayouts.filter(
      (payout) => payout.claimableAt <= now
    );

    for (const payout of claimablePayouts) {
      // Update payout status to claimable
      await ctx.db.patch(payout._id, {
        status: "claimable",
      });

      // Update project funding pool
      const pool = await ctx.db
        .query("fundingPools")
        .withIndex("by_project", (q) => q.eq("projectId", payout.projectId))
        .unique();

      if (pool) {
        await ctx.db.patch(pool._id, {
          pendingBalance: pool.pendingBalance - payout.amountCents,
          availableBalance: pool.availableBalance + payout.amountCents,
          updatedAt: now,
        });
      }

      // Get project for notification
      const project = await ctx.db.get(payout.projectId);
      if (project && project.claimedBy) {
        // Create notification for maintainer
        await ctx.db.insert("notifications", {
          userId: project.claimedBy,
          type: "payout_available",
          title: "Funds Available",
          message: `$${(payout.amountCents / 100).toFixed(2)} is now available for payout`,
          projectId: payout.projectId,
          transactionId: payout.transactionId,
          read: false,
          createdAt: now,
        });
      }
    }

    return { processed: claimablePayouts.length };
  },
});

/**
 * Send reminders for unclaimed projects with pending funds (90 days)
 * Should be run daily via Convex cron
 */
export const sendUnclaimedReminders = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const ninetyDaysAgo = now - 90 * 24 * 60 * 60 * 1000;

    // Find unclaimed projects with funding pools
    const unclaimedProjects = await ctx.db
      .query("projects")
      .withIndex("by_status", (q) => q.eq("status", "unclaimed"))
      .collect();

    let remindersSent = 0;

    for (const project of unclaimedProjects) {
      // Check if project was created more than 90 days ago
      if (project.createdAt > ninetyDaysAgo) continue;

      // Check if project has pending funds
      const pool = await ctx.db
        .query("fundingPools")
        .withIndex("by_project", (q) => q.eq("projectId", project._id))
        .unique();

      if (!pool || pool.pendingBalance <= 0) continue;

      // TODO: Send email reminder to potential maintainers
      // For now, just log it
      console.log(
        `[Reminder] Unclaimed project ${project.repoOwner}/${project.repoName} ` +
          `has $${(pool.pendingBalance / 100).toFixed(2)} pending for 90+ days`
      );
      remindersSent++;
    }

    return { remindersSent };
  },
});

/**
 * Process unclaimed funds redirect/refund (180/365 days)
 * Should be run daily via Convex cron
 */
export const processUnclaimedFunds = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const oneEightyDaysAgo = now - 180 * 24 * 60 * 60 * 1000;
    const oneYearAgo = now - 365 * 24 * 60 * 60 * 1000;

    // Find unclaimed projects
    const unclaimedProjects = await ctx.db
      .query("projects")
      .withIndex("by_status", (q) => q.eq("status", "unclaimed"))
      .collect();

    let redirected = 0;
    let refunded = 0;

    for (const project of unclaimedProjects) {
      const pool = await ctx.db
        .query("fundingPools")
        .withIndex("by_project", (q) => q.eq("projectId", project._id))
        .unique();

      if (!pool || pool.pendingBalance <= 0) continue;

      // 365+ days: Refund to sponsors or OSS fund
      if (project.createdAt <= oneYearAgo) {
        // TODO: Implement actual refund logic
        // - Get all sponsorships for this project
        // - Refund proportionally to each sponsor
        // - Or transfer to platform OSS fund
        console.log(
          `[Refund] Project ${project.repoOwner}/${project.repoName} ` +
            `unclaimed for 365+ days - $${(pool.pendingBalance / 100).toFixed(2)} to be refunded`
        );
        refunded++;
        continue;
      }

      // 180+ days: Allow redirect to parent project (if fork)
      if (project.createdAt <= oneEightyDaysAgo && project.isFork && project.parentRepoId) {
        // TODO: Implement redirect logic
        // - Find parent project
        // - Transfer funds if parent is claimed
        console.log(
          `[Redirect] Fork ${project.repoOwner}/${project.repoName} ` +
            `unclaimed for 180+ days - eligible for parent redirect`
        );
        redirected++;
      }
    }

    return { redirected, refunded };
  },
});

/**
 * Reset attention tokens monthly
 * Should be run on the 1st of each month via Convex cron
 *
 * TODO: Re-implement once user roles/tiers are added back to schema
 */
export const resetAttentionTokens = mutation({
  args: {},
  handler: async () => {
    // Placeholder - user roles/tiers need to be re-added to schema
    return { usersReset: 0 };
  },
});

/**
 * Daily maintainer sync for all claimed projects
 * Per SPEC.md Section 2.3: Maintainer Sync
 * Should be run daily via Convex cron
 */
export const dailyMaintainerSync = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Get all claimed projects
    const claimedProjects = await ctx.db
      .query("projects")
      .withIndex("by_status", (q) => q.eq("status", "claimed"))
      .collect();

    let scheduled = 0;

    for (const project of claimedProjects) {
      // Schedule a sync for each project (staggered to avoid rate limits)
      await ctx.scheduler.runAfter(
        scheduled * 2000, // 2 seconds between each
        internal.maintainerSync.syncFromGitHub,
        {
          projectId: project._id,
          syncType: "scheduled",
        }
      );
      scheduled++;
    }

    return { projectsScheduled: scheduled };
  },
});

/**
 * Auto-close expired governance votes
 * Per SPEC.md Section 4.8: Governance Votes
 * Should be run hourly via Convex cron
 */
export const autoCloseExpiredVotes = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // Find all active votes that have passed their close time
    const activeVotes = await ctx.db
      .query("governanceVotes")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();

    const expiredVotes = activeVotes.filter((v) => v.closesAt <= now);
    let closed = 0;

    for (const vote of expiredVotes) {
      // Get all responses for this vote
      const responses = await ctx.db
        .query("voteResponses")
        .withIndex("by_vote", (q) => q.eq("governanceVoteId", vote._id))
        .collect();

      // Calculate results
      const resultMap = new Map<string, { totalVotingPower: number; voteCount: number }>();

      for (const option of vote.options) {
        resultMap.set(option.id, { totalVotingPower: 0, voteCount: 0 });
      }

      for (const response of responses) {
        if (response.optionId) {
          const current = resultMap.get(response.optionId);
          if (current) {
            current.totalVotingPower += response.votingPower;
            current.voteCount += 1;
          }
        }
      }

      const results = Array.from(resultMap.entries()).map(([optionId, data]) => ({
        optionId,
        totalVotingPower: data.totalVotingPower,
        voteCount: data.voteCount,
      }));

      // Update vote status
      await ctx.db.patch(vote._id, {
        status: "closed",
        results,
        closedAt: now,
      });

      // Notify project owner
      const project = await ctx.db.get(vote.projectId);
      if (project?.claimedBy) {
        await ctx.db.insert("notifications", {
          userId: project.claimedBy,
          type: "governance_vote_closed",
          title: "Governance Vote Closed",
          message: `Vote "${vote.title}" has ended with ${responses.length} votes.`,
          projectId: vote.projectId,
          governanceVoteId: vote._id,
          read: false,
          createdAt: now,
        });
      }

      closed++;
    }

    return { votesClosed: closed };
  },
});

/**
 * Query to check scheduled job status (for admin dashboard)
 */
export const getScheduledJobStats = query({
  args: {},
  handler: async (ctx) => {
    const pendingPayouts = await ctx.db
      .query("pendingPayouts")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .collect();

    const claimablePayouts = await ctx.db
      .query("pendingPayouts")
      .withIndex("by_status", (q) => q.eq("status", "claimable"))
      .collect();

    const unclaimedProjects = await ctx.db
      .query("projects")
      .withIndex("by_status", (q) => q.eq("status", "unclaimed"))
      .collect();

    return {
      pendingPayoutsCount: pendingPayouts.length,
      claimablePayoutsCount: claimablePayouts.length,
      unclaimedProjectsCount: unclaimedProjects.length,
    };
  },
});
