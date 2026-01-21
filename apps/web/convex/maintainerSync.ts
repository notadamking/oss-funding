import { v } from "convex/values";
import { mutation, query, internalMutation, internalAction, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { getAuthUserId } from "@convex-dev/auth/server";

/**
 * Sync maintainers from GitHub for a specific project
 * Per SPEC.md Section 2.3: Maintainer Sync
 */
export const syncFromGitHub = internalAction({
  args: {
    projectId: v.id("projects"),
    syncType: v.union(
      v.literal("initial"),
      v.literal("scheduled"),
      v.literal("manual")
    ),
  },
  handler: async (ctx, args): Promise<{ success: boolean; error?: string; added?: number; flagged?: number }> => {
    // Get project details
    const project = await ctx.runQuery(internal.maintainerSync.getProjectForSync, {
      projectId: args.projectId,
    });

    if (!project || project.status !== "claimed") {
      return { success: false, error: "Project not found or not claimed" };
    }

    // Get current maintainers from database
    const currentMaintainers: Array<{
      _id: string;
      userId: string;
      projectId: string;
      role: string;
      githubUsername?: string;
    }> = await ctx.runQuery(internal.maintainerSync.getCurrentMaintainers, {
      projectId: args.projectId,
    });

    // Get GitHub credentials for API access
    const credentials = await ctx.runQuery(internal.maintainerSync.getGitHubCredentials, {
      projectId: args.projectId,
    });

    if (!credentials?.accessToken) {
      // Try to use public API (limited)
      const collaborators = await fetchGitHubCollaboratorsPublic(
        project.repoOwner,
        project.repoName
      );

      if (collaborators.error) {
        await ctx.runMutation(internal.maintainerSync.logSyncResult, {
          projectId: args.projectId,
          syncType: args.syncType,
          addedMaintainers: [],
          removedMaintainers: [],
          status: "failed",
          errorMessage: collaborators.error,
        });
        return { success: false, error: collaborators.error };
      }

      // Process the collaborators
      const result: { success: boolean; added: number; flagged: number } = await ctx.runMutation(internal.maintainerSync.processSyncResults, {
        projectId: args.projectId,
        syncType: args.syncType,
        currentMaintainers,
        githubCollaborators: collaborators.data || [],
      });

      return result;
    }

    // Fetch collaborators using OAuth token
    const collaborators = await fetchGitHubCollaboratorsAuth(
      project.repoOwner,
      project.repoName,
      credentials.accessToken
    );

    if (collaborators.error) {
      await ctx.runMutation(internal.maintainerSync.logSyncResult, {
        projectId: args.projectId,
        syncType: args.syncType,
        addedMaintainers: [],
        removedMaintainers: [],
        status: "failed",
        errorMessage: collaborators.error,
      });
      return { success: false, error: collaborators.error };
    }

    // Process the collaborators
    const result: { success: boolean; added: number; flagged: number } = await ctx.runMutation(internal.maintainerSync.processSyncResults, {
      projectId: args.projectId,
      syncType: args.syncType,
      currentMaintainers,
      githubCollaborators: collaborators.data || [],
    });

    return result;
  },
});

/**
 * Fetch GitHub collaborators using public API (rate limited)
 * Note: The /collaborators endpoint requires authentication, so without
 * stored credentials we cannot accurately fetch maintainers.
 */
async function fetchGitHubCollaboratorsPublic(
  _owner: string,
  _repo: string
): Promise<{ data?: GitHubCollaborator[]; error?: string }> {
  // The GitHub /collaborators endpoint requires authentication.
  // Without stored OAuth credentials, we cannot fetch the actual collaborators.
  // Return an error explaining this to the user.
  return {
    error: "GitHub authentication required. Please re-authenticate with GitHub to sync maintainers. The collaborators API requires write access to the repository.",
  };
}

/**
 * Fetch GitHub collaborators using authenticated API
 * Uses affiliation=direct to only get direct collaborators, not org members
 */
async function fetchGitHubCollaboratorsAuth(
  owner: string,
  repo: string,
  accessToken: string
): Promise<{ data?: GitHubCollaborator[]; error?: string }> {
  try {
    // Use affiliation=direct to only get collaborators explicitly added to the repo
    // This excludes organization members who have access through team membership
    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/collaborators?affiliation=direct&per_page=100`,
      {
        headers: {
          Accept: "application/vnd.github.v3+json",
          Authorization: `Bearer ${accessToken}`,
          "User-Agent": "oss-funding-platform",
        },
      }
    );

    if (!response.ok) {
      if (response.status === 403) {
        return { error: "Insufficient permissions to access collaborators" };
      }
      if (response.status === 404) {
        return { error: "Repository not found" };
      }
      return { error: `GitHub API error: ${response.status}` };
    }

    const collaborators = await response.json();

    // Filter to only include write/admin access
    return {
      data: collaborators
        .filter((c: { permissions?: { admin?: boolean; push?: boolean } }) =>
          c.permissions?.admin || c.permissions?.push
        )
        .map((c: { login: string; id: number; permissions?: { admin?: boolean } }) => ({
          login: c.login,
          id: c.id,
          permission: c.permissions?.admin ? "admin" : "write",
        })),
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to fetch collaborators" };
  }
}

interface GitHubCollaborator {
  login: string;
  id: number;
  permission: "admin" | "write";
}

// Internal queries for the action to use

export const getProjectForSync = internalQuery({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.projectId);
  },
});

export const getCurrentMaintainers = internalQuery({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args): Promise<Array<{
    _id: string;
    userId: string;
    projectId: string;
    role: string;
    githubUsername?: string;
  }>> => {
    const maintainers = await ctx.db
      .query("projectMaintainers")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    // Get user details for each maintainer
    const withDetails = await Promise.all(
      maintainers.map(async (m) => {
        const user = await ctx.db.get(m.userId);
        return {
          _id: m._id,
          userId: m.userId,
          projectId: m.projectId,
          role: m.role,
          githubUsername: user?.name || undefined,
        };
      })
    );

    return withDetails;
  },
});

export const getGitHubCredentials = internalQuery({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId);
    if (!project?.claimedBy) return null;

    return await ctx.db
      .query("githubCredentials")
      .withIndex("by_user", (q) => q.eq("userId", project.claimedBy!))
      .first();
  },
});

export const processSyncResults = internalMutation({
  args: {
    projectId: v.id("projects"),
    syncType: v.union(v.literal("initial"), v.literal("scheduled"), v.literal("manual")),
    currentMaintainers: v.array(v.any()),
    githubCollaborators: v.array(v.object({
      login: v.string(),
      id: v.number(),
      permission: v.union(v.literal("admin"), v.literal("write")),
    })),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const addedMaintainers: { githubUsername: string; role: string }[] = [];
    const removedMaintainers: { githubUsername: string; flaggedForReview: boolean }[] = [];

    // Find maintainers to add (in GitHub but not in DB)
    const currentUsernames = new Set(
      args.currentMaintainers
        .map((m: { githubUsername?: string }) => m.githubUsername?.toLowerCase())
        .filter(Boolean)
    );

    // Also check pending maintainers
    const existingPending = await ctx.db
      .query("pendingMaintainers")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    const pendingUsernames = new Set(
      existingPending.map((p) => p.githubUsername.toLowerCase())
    );

    for (const collab of args.githubCollaborators) {
      const loginLower = collab.login.toLowerCase();
      if (!currentUsernames.has(loginLower) && !pendingUsernames.has(loginLower)) {
        // New collaborator - add as pending maintainer
        await ctx.db.insert("pendingMaintainers", {
          projectId: args.projectId,
          githubUsername: collab.login,
          githubId: collab.id,
          permission: collab.permission,
          addedAt: now,
        });

        addedMaintainers.push({
          githubUsername: collab.login,
          role: collab.permission === "admin" ? "maintainer" : "maintainer",
        });
      }
    }

    // Find maintainers to flag for review (in DB but not in GitHub)
    const githubUsernames = new Set(
      args.githubCollaborators.map((c) => c.login.toLowerCase())
    );

    for (const maintainer of args.currentMaintainers) {
      if (maintainer.githubUsername &&
          !githubUsernames.has(maintainer.githubUsername.toLowerCase()) &&
          maintainer.role !== "primary") { // Never remove primary
        removedMaintainers.push({
          githubUsername: maintainer.githubUsername,
          flaggedForReview: true, // We flag but don't auto-remove
        });
      }
    }

    // Log the sync result
    await ctx.db.insert("maintainerSyncLogs", {
      projectId: args.projectId,
      syncType: args.syncType,
      addedMaintainers,
      removedMaintainers,
      status: "success",
      syncedAt: now,
    });

    // If there were changes, notify the primary maintainer
    if (addedMaintainers.length > 0 || removedMaintainers.length > 0) {
      const project = await ctx.db.get(args.projectId);
      if (project?.claimedBy) {
        await ctx.db.insert("notifications", {
          userId: project.claimedBy,
          type: "maintainer_sync",
          title: "Maintainer List Updated",
          message: `Maintainer sync completed for ${project.repoOwner}/${project.repoName}. ${addedMaintainers.length} added, ${removedMaintainers.length} flagged for review.`,
          projectId: args.projectId,
          read: false,
          createdAt: now,
        });
      }
    }

    return {
      success: true,
      added: addedMaintainers.length,
      flagged: removedMaintainers.length,
    };
  },
});

export const logSyncResult = internalMutation({
  args: {
    projectId: v.id("projects"),
    syncType: v.union(v.literal("initial"), v.literal("scheduled"), v.literal("manual")),
    addedMaintainers: v.array(v.object({
      githubUsername: v.string(),
      role: v.string(),
    })),
    removedMaintainers: v.array(v.object({
      githubUsername: v.string(),
      flaggedForReview: v.boolean(),
    })),
    status: v.union(v.literal("success"), v.literal("failed"), v.literal("partial")),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("maintainerSyncLogs", {
      projectId: args.projectId,
      syncType: args.syncType,
      addedMaintainers: args.addedMaintainers,
      removedMaintainers: args.removedMaintainers,
      status: args.status,
      errorMessage: args.errorMessage,
      syncedAt: Date.now(),
    });
  },
});

/**
 * Get sync history for a project
 */
export const getSyncHistory = query({
  args: {
    projectId: v.id("projects"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("maintainerSyncLogs")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .take(args.limit ?? 10);
  },
});

/**
 * Clear all pending maintainers for a project (used to fix incorrect syncs)
 */
export const clearPendingMaintainers = mutation({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Check if user is a primary maintainer
    const maintainer = await ctx.db
      .query("projectMaintainers")
      .withIndex("by_project_and_user", (q) =>
        q.eq("projectId", args.projectId).eq("userId", userId)
      )
      .first();

    if (!maintainer || maintainer.role !== "primary") {
      throw new Error("Only primary maintainers can clear pending maintainers");
    }

    // Delete all pending maintainers for this project
    const pending = await ctx.db
      .query("pendingMaintainers")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    for (const p of pending) {
      await ctx.db.delete(p._id);
    }

    return { success: true, deleted: pending.length };
  },
});

/**
 * Manually trigger a maintainer sync (for project owners)
 */
export const triggerManualSync = mutation({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Check if user is a primary maintainer
    const maintainer = await ctx.db
      .query("projectMaintainers")
      .withIndex("by_project_and_user", (q) =>
        q.eq("projectId", args.projectId).eq("userId", userId)
      )
      .first();

    if (!maintainer || maintainer.role !== "primary") {
      throw new Error("Only primary maintainers can trigger sync");
    }

    // Schedule the sync action
    await ctx.scheduler.runAfter(0, internal.maintainerSync.syncFromGitHub, {
      projectId: args.projectId,
      syncType: "manual",
    });

    return { success: true, message: "Sync scheduled" };
  },
});
