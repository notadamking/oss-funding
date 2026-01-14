import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

/**
 * Get current user by external ID (from OAuth)
 */
export const getByExternalId = query({
  args: {
    provider: v.string(),
    externalId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_external_id", (q) =>
        q.eq("provider", args.provider).eq("externalId", args.externalId)
      )
      .unique();
  },
});

/**
 * Get user by ID
 */
export const getById = query({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});

/**
 * Create or update user from OAuth
 */
export const upsertFromOAuth = mutation({
  args: {
    provider: v.string(),
    externalId: v.string(),
    email: v.string(),
    name: v.string(),
    username: v.string(),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const existing = await ctx.db
      .query("users")
      .withIndex("by_external_id", (q) =>
        q.eq("provider", args.provider).eq("externalId", args.externalId)
      )
      .unique();

    if (existing) {
      // Update existing user
      await ctx.db.patch(existing._id, {
        email: args.email,
        name: args.name,
        username: args.username,
        avatarUrl: args.avatarUrl,
        updatedAt: now,
      });
      return existing._id;
    }

    // Create new user
    return await ctx.db.insert("users", {
      provider: args.provider,
      externalId: args.externalId,
      email: args.email,
      name: args.name,
      username: args.username,
      avatarUrl: args.avatarUrl,
      roles: [], // No roles by default
      createdAt: now,
      updatedAt: now,
    });
  },
});

/**
 * Add a role to a user
 */
export const addRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(
      v.literal("maintainer"),
      v.literal("sponsor"),
      v.literal("admin")
    ),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found");
    }

    if (user.roles.includes(args.role)) {
      return; // Role already exists
    }

    await ctx.db.patch(args.userId, {
      roles: [...user.roles, args.role],
      updatedAt: Date.now(),
    });
  },
});

/**
 * Update sponsor tier
 */
export const updateSponsorTier = mutation({
  args: {
    userId: v.id("users"),
    tier: v.union(v.literal("free"), v.literal("paid")),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Ensure user has sponsor role
    if (!user.roles.includes("sponsor")) {
      await ctx.db.patch(args.userId, {
        roles: [...user.roles, "sponsor"],
        sponsorTier: args.tier,
        updatedAt: Date.now(),
      });
    } else {
      await ctx.db.patch(args.userId, {
        sponsorTier: args.tier,
        updatedAt: Date.now(),
      });
    }
  },
});

/**
 * Get user's notifications
 */
export const getNotifications = query({
  args: {
    userId: v.id("users"),
    unreadOnly: v.optional(v.boolean()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;

    if (args.unreadOnly) {
      return await ctx.db
        .query("notifications")
        .withIndex("by_user_and_read", (q) =>
          q.eq("userId", args.userId).eq("read", false)
        )
        .take(limit);
    }

    return await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .take(limit);
  },
});

/**
 * Mark notification as read
 */
export const markNotificationRead = mutation({
  args: {
    notificationId: v.id("notifications"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.notificationId, {
      read: true,
      readAt: Date.now(),
    });
  },
});
