import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { Id } from "./_generated/dataModel";

/**
 * List all governance votes for a project
 */
export const listByProject = query({
  args: {
    projectId: v.id("projects"),
    status: v.optional(v.union(
      v.literal("draft"),
      v.literal("active"),
      v.literal("closed"),
      v.literal("archived")
    )),
  },
  handler: async (ctx, args) => {
    let query = ctx.db
      .query("governanceVotes")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId));

    const votes = await query.collect();

    // Filter by status if provided
    if (args.status) {
      return votes.filter((v) => v.status === args.status);
    }

    return votes;
  },
});

/**
 * Get a single governance vote by ID
 */
export const get = query({
  args: { voteId: v.id("governanceVotes") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.voteId);
  },
});

/**
 * Get active votes for a project (for sponsors to see)
 */
export const getActiveVotes = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const votes = await ctx.db
      .query("governanceVotes")
      .withIndex("by_project_and_status", (q) =>
        q.eq("projectId", args.projectId).eq("status", "active")
      )
      .collect();

    return votes;
  },
});

/**
 * Check if user has already voted
 */
export const hasUserVoted = query({
  args: {
    voteId: v.id("governanceVotes"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return false;

    const existingVote = await ctx.db
      .query("voteResponses")
      .withIndex("by_vote_and_voter", (q) =>
        q.eq("governanceVoteId", args.voteId).eq("voterId", userId)
      )
      .first();

    return !!existingVote;
  },
});

/**
 * Get vote responses with aggregated results
 */
export const getVoteResults = query({
  args: { voteId: v.id("governanceVotes") },
  handler: async (ctx, args) => {
    const vote = await ctx.db.get(args.voteId);
    if (!vote) return null;

    const responses = await ctx.db
      .query("voteResponses")
      .withIndex("by_vote", (q) => q.eq("governanceVoteId", args.voteId))
      .collect();

    // Aggregate results by option
    const resultsByOption: Record<string, { totalPower: number; voteCount: number }> = {};

    for (const option of vote.options) {
      resultsByOption[option.id] = { totalPower: 0, voteCount: 0 };
    }

    for (const response of responses) {
      if (response.optionId && resultsByOption[response.optionId]) {
        resultsByOption[response.optionId].totalPower += response.votingPower;
        resultsByOption[response.optionId].voteCount += 1;
      }
    }

    return {
      vote,
      totalResponses: responses.length,
      totalTokensSpent: responses.reduce((sum, r) => sum + r.tokensSpent, 0),
      resultsByOption,
    };
  },
});

/**
 * Create a new governance vote (project owner only)
 */
export const create = mutation({
  args: {
    projectId: v.id("projects"),
    type: v.union(
      v.literal("advisory_poll"),
      v.literal("priority_vote"),
      v.literal("direction_vote")
    ),
    title: v.string(),
    description: v.string(),
    options: v.array(v.object({
      id: v.string(),
      label: v.string(),
      description: v.optional(v.string()),
    })),
    durationDays: v.number(),
    visibility: v.union(v.literal("public"), v.literal("sponsor_only")),
    votingMethod: v.union(
      v.literal("simple_majority"),
      v.literal("ranked_choice"),
      v.literal("quadratic")
    ),
    publishImmediately: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }

    // Verify user owns this project
    const project = await ctx.db.get(args.projectId);
    if (!project || project.claimedBy !== userId) {
      throw new Error("Only project owners can create governance votes");
    }

    // Validate options (2-10 required)
    if (args.options.length < 2 || args.options.length > 10) {
      throw new Error("Governance votes must have between 2 and 10 options");
    }

    // Validate duration (max 30 days)
    if (args.durationDays < 1 || args.durationDays > 30) {
      throw new Error("Vote duration must be between 1 and 30 days");
    }

    const now = Date.now();
    const closesAt = now + args.durationDays * 24 * 60 * 60 * 1000;

    const voteId = await ctx.db.insert("governanceVotes", {
      projectId: args.projectId,
      createdBy: userId,
      type: args.type,
      title: args.title,
      description: args.description,
      options: args.options,
      durationDays: args.durationDays,
      visibility: args.visibility,
      votingMethod: args.votingMethod,
      status: args.publishImmediately ? "active" : "draft",
      createdAt: now,
      closesAt,
    });

    // If published immediately, notify project sponsors
    if (args.publishImmediately) {
      await notifySponsorsOfNewVote(ctx, args.projectId, voteId, args.title, project.name);
    }

    return voteId;
  },
});

/**
 * Publish a draft vote
 */
export const publish = mutation({
  args: { voteId: v.id("governanceVotes") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }

    const vote = await ctx.db.get(args.voteId);
    if (!vote) {
      throw new Error("Vote not found");
    }

    // Verify ownership
    const project = await ctx.db.get(vote.projectId);
    if (!project || project.claimedBy !== userId) {
      throw new Error("Only project owners can publish votes");
    }

    if (vote.status !== "draft") {
      throw new Error("Only draft votes can be published");
    }

    const now = Date.now();
    const closesAt = now + vote.durationDays * 24 * 60 * 60 * 1000;

    await ctx.db.patch(args.voteId, {
      status: "active",
      closesAt,
    });

    // Notify sponsors
    await notifySponsorsOfNewVote(ctx, vote.projectId, args.voteId, vote.title, project.name);

    return { success: true };
  },
});

/**
 * Cast a vote on a governance poll
 */
export const castVote = mutation({
  args: {
    voteId: v.id("governanceVotes"),
    optionId: v.optional(v.string()),
    rankedOptions: v.optional(v.array(v.string())),
    tokensToSpend: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }

    const vote = await ctx.db.get(args.voteId);
    if (!vote) {
      throw new Error("Vote not found");
    }

    if (vote.status !== "active") {
      throw new Error("This vote is not currently active");
    }

    if (Date.now() > vote.closesAt) {
      throw new Error("This vote has expired");
    }

    // Check if user already voted
    const existingVote = await ctx.db
      .query("voteResponses")
      .withIndex("by_vote_and_voter", (q) =>
        q.eq("governanceVoteId", args.voteId).eq("voterId", userId)
      )
      .first();

    if (existingVote) {
      throw new Error("You have already voted on this poll");
    }

    // Validate vote input
    if (vote.votingMethod === "ranked_choice") {
      if (!args.rankedOptions || args.rankedOptions.length === 0) {
        throw new Error("Ranked options required for ranked choice voting");
      }
    } else {
      if (!args.optionId) {
        throw new Error("Option selection required");
      }
      // Validate option exists
      const validOption = vote.options.find((o) => o.id === args.optionId);
      if (!validOption) {
        throw new Error("Invalid option selected");
      }
    }

    // TODO: Validate user has enough attention tokens
    // For now, accept any positive token amount
    if (args.tokensToSpend < 1) {
      throw new Error("Must spend at least 1 token to vote");
    }

    // Calculate voting power (quadratic for quadratic voting)
    let votingPower = args.tokensToSpend;
    if (vote.votingMethod === "quadratic") {
      votingPower = Math.sqrt(args.tokensToSpend);
    }

    await ctx.db.insert("voteResponses", {
      governanceVoteId: args.voteId,
      voterId: userId,
      optionId: args.optionId,
      rankedOptions: args.rankedOptions,
      tokensSpent: args.tokensToSpend,
      votingPower,
      createdAt: Date.now(),
    });

    return { success: true, votingPower };
  },
});

/**
 * Close a vote (manual close by owner or auto-close)
 */
export const closeVote = mutation({
  args: { voteId: v.id("governanceVotes") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }

    const vote = await ctx.db.get(args.voteId);
    if (!vote) {
      throw new Error("Vote not found");
    }

    // Verify ownership
    const project = await ctx.db.get(vote.projectId);
    if (!project || project.claimedBy !== userId) {
      throw new Error("Only project owners can close votes");
    }

    if (vote.status !== "active") {
      throw new Error("Only active votes can be closed");
    }

    // Calculate final results
    const responses = await ctx.db
      .query("voteResponses")
      .withIndex("by_vote", (q) => q.eq("governanceVoteId", args.voteId))
      .collect();

    const results = vote.options.map((option) => {
      const optionResponses = responses.filter((r) => r.optionId === option.id);
      return {
        optionId: option.id,
        totalVotingPower: optionResponses.reduce((sum, r) => sum + r.votingPower, 0),
        voteCount: optionResponses.length,
      };
    });

    await ctx.db.patch(args.voteId, {
      status: "closed",
      closedAt: Date.now(),
      results,
    });

    // Notify sponsors of results
    const sponsorships = await ctx.db
      .query("sponsorships")
      .withIndex("by_project", (q) => q.eq("projectId", vote.projectId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .collect();

    const now = Date.now();
    for (const sponsorship of sponsorships) {
      await ctx.db.insert("notifications", {
        userId: sponsorship.sponsorId,
        type: "governance_vote_closed",
        title: "Governance Vote Closed",
        message: `The vote "${vote.title}" has been closed. View the results.`,
        projectId: vote.projectId,
        governanceVoteId: args.voteId,
        read: false,
        createdAt: now,
      });
    }

    return { success: true, results };
  },
});

/**
 * Archive a closed vote
 */
export const archive = mutation({
  args: { voteId: v.id("governanceVotes") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }

    const vote = await ctx.db.get(args.voteId);
    if (!vote) {
      throw new Error("Vote not found");
    }

    // Verify ownership
    const project = await ctx.db.get(vote.projectId);
    if (!project || project.claimedBy !== userId) {
      throw new Error("Only project owners can archive votes");
    }

    if (vote.status !== "closed") {
      throw new Error("Only closed votes can be archived");
    }

    await ctx.db.patch(args.voteId, {
      status: "archived",
      archivedAt: Date.now(),
    });

    return { success: true };
  },
});

/**
 * Internal mutation for scheduled vote closure
 */
export const autoCloseExpiredVotes = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // Find active votes that have passed their close time
    const expiredVotes = await ctx.db
      .query("governanceVotes")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .filter((q) => q.lt(q.field("closesAt"), now))
      .collect();

    for (const vote of expiredVotes) {
      // Calculate final results
      const responses = await ctx.db
        .query("voteResponses")
        .withIndex("by_vote", (q) => q.eq("governanceVoteId", vote._id))
        .collect();

      const results = vote.options.map((option) => {
        const optionResponses = responses.filter((r) => r.optionId === option.id);
        return {
          optionId: option.id,
          totalVotingPower: optionResponses.reduce((sum, r) => sum + r.votingPower, 0),
          voteCount: optionResponses.length,
        };
      });

      await ctx.db.patch(vote._id, {
        status: "closed",
        closedAt: now,
        results,
      });

      // Notify project owner
      const project = await ctx.db.get(vote.projectId);
      if (project && project.claimedBy) {
        await ctx.db.insert("notifications", {
          userId: project.claimedBy,
          type: "governance_vote_closed",
          title: "Governance Vote Auto-Closed",
          message: `Your vote "${vote.title}" has been automatically closed.`,
          projectId: vote.projectId,
          governanceVoteId: vote._id,
          read: false,
          createdAt: now,
        });
      }
    }

    return { closedCount: expiredVotes.length };
  },
});

/**
 * Helper function to notify sponsors of a new vote
 */
async function notifySponsorsOfNewVote(
  ctx: { db: { query: (table: string) => unknown; insert: (table: string, doc: unknown) => Promise<unknown> } },
  projectId: Id<"projects">,
  voteId: Id<"governanceVotes">,
  voteTitle: string,
  projectName: string
) {
  const db = ctx.db as {
    query: (table: "sponsorships") => {
      withIndex: (name: string, fn: (q: { eq: (field: string, value: Id<"projects">) => unknown }) => unknown) => {
        filter: (fn: (q: { eq: (field: unknown, value: string) => unknown; field: (name: string) => unknown }) => unknown) => {
          collect: () => Promise<Array<{ sponsorId: Id<"users"> }>>;
        };
      };
    };
    insert: (table: "notifications", doc: {
      userId: Id<"users">;
      type: string;
      title: string;
      message: string;
      projectId: Id<"projects">;
      governanceVoteId: Id<"governanceVotes">;
      read: boolean;
      createdAt: number;
    }) => Promise<unknown>;
  };

  const sponsorships = await db
    .query("sponsorships")
    .withIndex("by_project", (q: { eq: (field: string, value: Id<"projects">) => unknown }) => q.eq("projectId", projectId))
    .filter((q: { eq: (field: unknown, value: string) => unknown; field: (name: string) => unknown }) => q.eq(q.field("status"), "active"))
    .collect();

  const now = Date.now();
  for (const sponsorship of sponsorships) {
    await db.insert("notifications", {
      userId: sponsorship.sponsorId,
      type: "governance_vote_created",
      title: "New Governance Vote",
      message: `${projectName} has created a new vote: "${voteTitle}"`,
      projectId,
      governanceVoteId: voteId,
      read: false,
      createdAt: now,
    });
  }
}
