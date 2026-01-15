import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

/**
 * Get the currently authenticated user
 */
export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }
    return await ctx.db.get(userId);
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

/**
 * List all users with pagination (admin only)
 */
export const listAll = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;
    const users = await ctx.db.query("users").take(limit);
    return users;
  },
});

/**
 * Create a notification for a user
 */
export const createNotification = mutation({
  args: {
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
    projectId: v.optional(v.id("projects")),
    bountyId: v.optional(v.id("bounties")),
    transactionId: v.optional(v.id("transactions")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("notifications", {
      userId: args.userId,
      type: args.type,
      title: args.title,
      message: args.message,
      projectId: args.projectId,
      bountyId: args.bountyId,
      transactionId: args.transactionId,
      read: false,
      createdAt: Date.now(),
    });
  },
});
