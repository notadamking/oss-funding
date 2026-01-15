import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

/**
 * Default sponsorship tiers per SPEC.md Section 4.2
 * Project owners can customize these after claiming
 */
export const DEFAULT_TIERS = [
  {
    name: "Supporter",
    monthlyCostCents: 500, // $5
    attentionTokens: 5,
    expectations: ["Community recognition"],
    sortOrder: 0,
  },
  {
    name: "Bronze",
    monthlyCostCents: 2500, // $25
    attentionTokens: 15,
    expectations: ["README mention"],
    sortOrder: 1,
  },
  {
    name: "Silver",
    monthlyCostCents: 10000, // $100
    attentionTokens: 40,
    expectations: ["Priority issue triage"],
    sortOrder: 2,
  },
  {
    name: "Gold",
    monthlyCostCents: 50000, // $500
    attentionTokens: 100,
    expectations: ["Direct maintainer contact"],
    sortOrder: 3,
  },
  {
    name: "Platinum",
    monthlyCostCents: 200000, // $2000
    attentionTokens: 300,
    expectations: ["Roadmap input", "Dedicated support"],
    sortOrder: 4,
  },
];

/**
 * List all tiers for a project
 */
export const listByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const tiers = await ctx.db
      .query("sponsorshipTiers")
      .withIndex("by_project_and_order", (q) => q.eq("projectId", args.projectId))
      .collect();

    return tiers;
  },
});

/**
 * Get a single tier by ID
 */
export const get = query({
  args: { tierId: v.id("sponsorshipTiers") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.tierId);
  },
});

/**
 * Find the appropriate tier for a given amount
 * Returns the highest tier with monthlyCostCents <= amountCents
 */
export const getTierForAmount = query({
  args: {
    projectId: v.id("projects"),
    amountCents: v.number(),
  },
  handler: async (ctx, args) => {
    const tiers = await ctx.db
      .query("sponsorshipTiers")
      .withIndex("by_project_and_order", (q) => q.eq("projectId", args.projectId))
      .collect();

    // Sort by cost descending to find highest qualifying tier
    const sortedTiers = [...tiers].sort((a, b) => b.monthlyCostCents - a.monthlyCostCents);

    // Find highest tier where cost <= amount
    for (const tier of sortedTiers) {
      if (tier.monthlyCostCents <= args.amountCents) {
        return tier;
      }
    }

    // If no tier qualifies, return null (amount below minimum tier)
    return null;
  },
});

/**
 * Initialize default tiers for a project
 * Called when a project is first claimed
 */
export const initializeDefaults = mutation({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }

    // Verify user owns this project
    const project = await ctx.db.get(args.projectId);
    if (!project || project.claimedBy !== userId) {
      throw new Error("Not authorized to manage tiers for this project");
    }

    // Check if tiers already exist
    const existingTiers = await ctx.db
      .query("sponsorshipTiers")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .first();

    if (existingTiers) {
      throw new Error("Tiers already initialized for this project");
    }

    const now = Date.now();

    // Create default tiers
    const tierIds = [];
    for (const tier of DEFAULT_TIERS) {
      const tierId = await ctx.db.insert("sponsorshipTiers", {
        projectId: args.projectId,
        name: tier.name,
        monthlyCostCents: tier.monthlyCostCents,
        attentionTokens: tier.attentionTokens,
        expectations: tier.expectations,
        sortOrder: tier.sortOrder,
        isDefault: true,
        createdAt: now,
        updatedAt: now,
      });
      tierIds.push(tierId);
    }

    return tierIds;
  },
});

/**
 * Create a new tier
 */
export const create = mutation({
  args: {
    projectId: v.id("projects"),
    name: v.string(),
    monthlyCostCents: v.number(),
    attentionTokens: v.number(),
    expectations: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }

    // Verify user owns this project
    const project = await ctx.db.get(args.projectId);
    if (!project || project.claimedBy !== userId) {
      throw new Error("Not authorized to manage tiers for this project");
    }

    // Get current max sort order
    const existingTiers = await ctx.db
      .query("sponsorshipTiers")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    const maxOrder = existingTiers.reduce((max, t) => Math.max(max, t.sortOrder), -1);

    const now = Date.now();
    const tierId = await ctx.db.insert("sponsorshipTiers", {
      projectId: args.projectId,
      name: args.name,
      monthlyCostCents: args.monthlyCostCents,
      attentionTokens: args.attentionTokens,
      expectations: args.expectations,
      sortOrder: maxOrder + 1,
      isDefault: false,
      createdAt: now,
      updatedAt: now,
    });

    return tierId;
  },
});

/**
 * Update an existing tier
 */
export const update = mutation({
  args: {
    tierId: v.id("sponsorshipTiers"),
    name: v.optional(v.string()),
    monthlyCostCents: v.optional(v.number()),
    attentionTokens: v.optional(v.number()),
    expectations: v.optional(v.array(v.string())),
    sortOrder: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }

    const tier = await ctx.db.get(args.tierId);
    if (!tier) {
      throw new Error("Tier not found");
    }

    // Verify user owns the project
    const project = await ctx.db.get(tier.projectId);
    if (!project || project.claimedBy !== userId) {
      throw new Error("Not authorized to manage tiers for this project");
    }

    const updates: Record<string, unknown> = {
      updatedAt: Date.now(),
      isDefault: false, // Any modification makes it non-default
    };

    if (args.name !== undefined) updates.name = args.name;
    if (args.monthlyCostCents !== undefined) updates.monthlyCostCents = args.monthlyCostCents;
    if (args.attentionTokens !== undefined) updates.attentionTokens = args.attentionTokens;
    if (args.expectations !== undefined) updates.expectations = args.expectations;
    if (args.sortOrder !== undefined) updates.sortOrder = args.sortOrder;

    await ctx.db.patch(args.tierId, updates);

    // Notify active sponsors on this tier about the change
    const sponsorships = await ctx.db
      .query("sponsorships")
      .withIndex("by_tier", (q) => q.eq("tierId", args.tierId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .collect();

    const now = Date.now();
    for (const sponsorship of sponsorships) {
      await ctx.db.insert("notifications", {
        userId: sponsorship.sponsorId,
        type: "tier_modified",
        title: "Sponsorship Tier Updated",
        message: `The "${tier.name}" tier for ${project.name} has been modified.`,
        projectId: tier.projectId,
        read: false,
        createdAt: now,
      });
    }

    return args.tierId;
  },
});

/**
 * Delete a tier
 */
export const remove = mutation({
  args: { tierId: v.id("sponsorshipTiers") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }

    const tier = await ctx.db.get(args.tierId);
    if (!tier) {
      throw new Error("Tier not found");
    }

    // Verify user owns the project
    const project = await ctx.db.get(tier.projectId);
    if (!project || project.claimedBy !== userId) {
      throw new Error("Not authorized to manage tiers for this project");
    }

    // Check for active sponsorships using this tier
    const activeSponshorships = await ctx.db
      .query("sponsorships")
      .withIndex("by_tier", (q) => q.eq("tierId", args.tierId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .first();

    if (activeSponshorships) {
      throw new Error("Cannot delete tier with active sponsorships. Reassign sponsors first.");
    }

    await ctx.db.delete(args.tierId);

    return { success: true };
  },
});

/**
 * Reorder tiers
 */
export const reorder = mutation({
  args: {
    projectId: v.id("projects"),
    tierIds: v.array(v.id("sponsorshipTiers")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Authentication required");
    }

    // Verify user owns the project
    const project = await ctx.db.get(args.projectId);
    if (!project || project.claimedBy !== userId) {
      throw new Error("Not authorized to manage tiers for this project");
    }

    const now = Date.now();

    // Update sort order for each tier
    for (let i = 0; i < args.tierIds.length; i++) {
      const tier = await ctx.db.get(args.tierIds[i]);
      if (tier && tier.projectId === args.projectId) {
        await ctx.db.patch(args.tierIds[i], {
          sortOrder: i,
          updatedAt: now,
        });
      }
    }

    return { success: true };
  },
});
