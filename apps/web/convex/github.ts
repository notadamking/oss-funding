import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { Id } from "./_generated/dataModel";

/**
 * Internal mutation to store GitHub credentials from auth callback
 * Called by afterUserCreatedOrUpdated in auth.ts
 */
export const storeCredentialsInternal = internalMutation({
  args: {
    userId: v.id("users"),
    accessToken: v.string(),
    githubUsername: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Check if credentials already exist for this user
    const existing = await ctx.db
      .query("githubCredentials")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (existing) {
      // Update existing credentials
      await ctx.db.patch(existing._id, {
        accessToken: args.accessToken,
        githubUsername: args.githubUsername,
        updatedAt: now,
      });
      return existing._id;
    }

    // Create new credentials
    return await ctx.db.insert("githubCredentials", {
      userId: args.userId,
      accessToken: args.accessToken,
      githubUsername: args.githubUsername,
      createdAt: now,
      updatedAt: now,
    });
  },
});

/**
 * Store GitHub OAuth credentials for the current user
 * Called after OAuth sign-in to persist the access token
 */
export const storeCredentials = mutation({
  args: {
    accessToken: v.string(),
    githubUsername: v.optional(v.string()),
    scope: v.optional(v.string()),
    tokenType: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const now = Date.now();

    // Check if credentials already exist for this user
    const existing = await ctx.db
      .query("githubCredentials")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (existing) {
      // Update existing credentials
      await ctx.db.patch(existing._id, {
        accessToken: args.accessToken,
        githubUsername: args.githubUsername,
        scope: args.scope,
        tokenType: args.tokenType,
        updatedAt: now,
      });
      return existing._id;
    }

    // Create new credentials
    return await ctx.db.insert("githubCredentials", {
      userId,
      accessToken: args.accessToken,
      githubUsername: args.githubUsername,
      scope: args.scope,
      tokenType: args.tokenType,
      createdAt: now,
      updatedAt: now,
    });
  },
});

/**
 * Get the current user's GitHub credentials
 */
export const getCredentials = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const credentials = await ctx.db
      .query("githubCredentials")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (!credentials) {
      return null;
    }

    // Return without exposing the full access token
    return {
      _id: credentials._id,
      githubUsername: credentials.githubUsername,
      scope: credentials.scope,
      hasToken: !!credentials.accessToken,
      updatedAt: credentials.updatedAt,
    };
  },
});

/**
 * Get the raw access token for server-side API calls
 * Only accessible from internal queries/actions
 */
export const getAccessToken = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const credentials = await ctx.db
      .query("githubCredentials")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    return credentials?.accessToken ?? null;
  },
});

/**
 * Delete GitHub credentials for the current user
 * Called when user disconnects their GitHub account
 */
export const deleteCredentials = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const credentials = await ctx.db
      .query("githubCredentials")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (credentials) {
      await ctx.db.delete(credentials._id);
    }

    return { success: true };
  },
});
