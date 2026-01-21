import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

/**
 * Packages - NPM packages that can accumulate funding
 * Per SPEC.md Section 3: Packages as First-Class Entities
 */

/**
 * Get a package by name and registry
 */
export const getByName = query({
  args: {
    name: v.string(),
    registry: v.literal("npm"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("packages")
      .withIndex("by_name", (q) =>
        q.eq("name", args.name).eq("registry", args.registry)
      )
      .unique();
  },
});

/**
 * Get a package by ID
 */
export const getById = query({
  args: {
    packageId: v.id("packages"),
  },
  handler: async (ctx, args) => {
    const pkg = await ctx.db.get(args.packageId);
    if (!pkg) return null;

    // Get linked project if exists
    let linkedProject = null;
    if (pkg.projectId) {
      linkedProject = await ctx.db.get(pkg.projectId);
    }

    return {
      ...pkg,
      linkedProject,
    };
  },
});

/**
 * List packages by link status
 */
export const listByStatus = query({
  args: {
    status: v.union(
      v.literal("unlinked"),
      v.literal("pending_verification"),
      v.literal("verified")
    ),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("packages")
      .withIndex("by_link_status", (q) => q.eq("linkStatus", args.status))
      .take(args.limit ?? 50);
  },
});

/**
 * List packages linked to a project
 */
export const listByProject = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("packages")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
  },
});

/**
 * Create or update a package record (usually from NPM registry scan)
 */
export const upsert = mutation({
  args: {
    name: v.string(),
    registry: v.literal("npm"),
    version: v.optional(v.string()),
    repositoryUrl: v.optional(v.string()),
    repositoryDirectory: v.optional(v.string()),
    homepage: v.optional(v.string()),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    // Check if package already exists
    const existing = await ctx.db
      .query("packages")
      .withIndex("by_name", (q) =>
        q.eq("name", args.name).eq("registry", args.registry)
      )
      .unique();

    if (existing) {
      // Update existing package
      await ctx.db.patch(existing._id, {
        version: args.version,
        repositoryUrl: args.repositoryUrl,
        repositoryDirectory: args.repositoryDirectory,
        homepage: args.homepage,
        description: args.description,
        lastMetadataSync: now,
        updatedAt: now,
      });
      return existing._id;
    }

    // Create new package
    return await ctx.db.insert("packages", {
      name: args.name,
      registry: args.registry,
      version: args.version,
      linkStatus: "unlinked",
      repositoryUrl: args.repositoryUrl,
      repositoryDirectory: args.repositoryDirectory,
      homepage: args.homepage,
      description: args.description,
      accumulatedFundsCents: 0,
      accumulatedCurrency: "usd",
      discoveredAt: now,
      lastMetadataSync: now,
      createdAt: now,
      updatedAt: now,
    });
  },
});

/**
 * Link a package to a project (after manifest verification)
 */
export const linkToProject = mutation({
  args: {
    packageId: v.id("packages"),
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const pkg = await ctx.db.get(args.packageId);
    if (!pkg) {
      throw new Error("Package not found");
    }

    if (pkg.linkStatus === "verified") {
      throw new Error("Package is already linked to a project");
    }

    // Check if user is a maintainer of the project
    const maintainer = await ctx.db
      .query("projectMaintainers")
      .withIndex("by_project_and_user", (q) =>
        q.eq("projectId", args.projectId).eq("userId", userId)
      )
      .first();

    if (!maintainer) {
      throw new Error("Only project maintainers can link packages");
    }

    const now = Date.now();

    // Update package status
    await ctx.db.patch(args.packageId, {
      linkStatus: "verified",
      projectId: args.projectId,
      linkedAt: now,
      linkedBy: userId,
      updatedAt: now,
    });

    // Transfer accumulated funds to project if any
    if (pkg.accumulatedFundsCents > 0) {
      const pool = await ctx.db
        .query("fundingPools")
        .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
        .unique();

      if (pool) {
        // Add to pending balance (subject to delayed payout)
        await ctx.db.patch(pool._id, {
          pendingBalance: pool.pendingBalance + pkg.accumulatedFundsCents,
          totalReceived: pool.totalReceived + pkg.accumulatedFundsCents,
          updatedAt: now,
        });

        // Create transaction record
        await ctx.db.insert("transactions", {
          type: "sponsorship_received",
          amountCents: pkg.accumulatedFundsCents,
          currency: pkg.accumulatedCurrency,
          projectId: args.projectId,
          description: `Accumulated package funding from ${pkg.name}`,
          createdAt: now,
        });

        // Reset accumulated funds
        await ctx.db.patch(args.packageId, {
          accumulatedFundsCents: 0,
        });
      }
    }

    // Update all pending package funding records
    const pendingFunding = await ctx.db
      .query("packageFunding")
      .withIndex("by_package", (q) => q.eq("packageId", args.packageId))
      .filter((q) => q.eq(q.field("status"), "pending"))
      .collect();

    for (const funding of pendingFunding) {
      await ctx.db.patch(funding._id, {
        status: "transferred",
        transferredAt: now,
      });
    }

    // Notify project owner
    const project = await ctx.db.get(args.projectId);
    if (project?.claimedBy) {
      await ctx.db.insert("notifications", {
        userId: project.claimedBy,
        type: "package_linked",
        title: "Package Linked",
        message: `Package ${pkg.name} has been linked to ${project.repoOwner}/${project.repoName}${pkg.accumulatedFundsCents > 0 ? `. $${(pkg.accumulatedFundsCents / 100).toFixed(2)} in accumulated funds transferred.` : "."}`,
        projectId: args.projectId,
        read: false,
        createdAt: now,
      });
    }

    return { success: true };
  },
});

/**
 * Fund a package directly (even if unlinked)
 */
export const fundPackage = mutation({
  args: {
    packageId: v.id("packages"),
    amountCents: v.number(),
    currency: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const pkg = await ctx.db.get(args.packageId);
    if (!pkg) {
      throw new Error("Package not found");
    }

    if (args.amountCents < 100) {
      throw new Error("Minimum funding amount is $1");
    }

    const now = Date.now();

    if (pkg.linkStatus === "verified" && pkg.projectId) {
      // Package is linked - fund the project directly
      const pool = await ctx.db
        .query("fundingPools")
        .withIndex("by_project", (q) => q.eq("projectId", pkg.projectId!))
        .unique();

      if (pool) {
        await ctx.db.patch(pool._id, {
          pendingBalance: pool.pendingBalance + args.amountCents,
          totalReceived: pool.totalReceived + args.amountCents,
          updatedAt: now,
        });

        await ctx.db.insert("transactions", {
          type: "sponsorship_received",
          amountCents: args.amountCents,
          currency: args.currency,
          projectId: pkg.projectId,
          userId,
          description: `Package funding for ${pkg.name}`,
          createdAt: now,
        });
      }

      // Record the funding
      await ctx.db.insert("packageFunding", {
        packageId: args.packageId,
        sponsorId: userId,
        amountCents: args.amountCents,
        currency: args.currency,
        status: "transferred",
        transferredAt: now,
        createdAt: now,
      });
    } else {
      // Package is unlinked - accumulate funds
      await ctx.db.patch(args.packageId, {
        accumulatedFundsCents: pkg.accumulatedFundsCents + args.amountCents,
        updatedAt: now,
      });

      // Record pending funding
      await ctx.db.insert("packageFunding", {
        packageId: args.packageId,
        sponsorId: userId,
        amountCents: args.amountCents,
        currency: args.currency,
        status: "pending",
        createdAt: now,
      });
    }

    return { success: true };
  },
});

/**
 * Get package funding history
 */
export const getFundingHistory = query({
  args: {
    packageId: v.id("packages"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("packageFunding")
      .withIndex("by_package", (q) => q.eq("packageId", args.packageId))
      .order("desc")
      .take(args.limit ?? 20);
  },
});

/**
 * Get packages with accumulated funds (for discovery)
 */
export const getPackagesWithFunds = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const packages = await ctx.db
      .query("packages")
      .withIndex("by_link_status", (q) => q.eq("linkStatus", "unlinked"))
      .collect();

    // Filter to only packages with funds and sort by amount
    return packages
      .filter((p) => p.accumulatedFundsCents > 0)
      .sort((a, b) => b.accumulatedFundsCents - a.accumulatedFundsCents)
      .slice(0, args.limit ?? 20);
  },
});

/**
 * Search packages by name
 */
export const search = query({
  args: {
    query: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    if (args.query.length < 2) {
      return [];
    }

    const packages = await ctx.db.query("packages").collect();

    const queryLower = args.query.toLowerCase();
    return packages
      .filter((p) => p.name.toLowerCase().includes(queryLower))
      .slice(0, args.limit ?? 20);
  },
});

/**
 * Look up funding status for multiple dependencies by their GitHub repository info
 * Returns projects that match the given owner/repo combinations
 */
export const lookupDependencyProjects = query({
  args: {
    dependencies: v.array(
      v.object({
        name: v.string(),
        repositoryOwner: v.optional(v.string()),
        repositoryName: v.optional(v.string()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const results: Array<{
      name: string;
      projectId?: string;
      projectStatus?: string;
      fundingPoolBalance?: number;
      monthlyFunding?: number;
    }> = [];

    for (const dep of args.dependencies) {
      const result: (typeof results)[0] = { name: dep.name };

      // Look up by repository if we have that info
      if (dep.repositoryOwner && dep.repositoryName) {
        const project = await ctx.db
          .query("projects")
          .withIndex("by_repo", (q) =>
            q
              .eq("provider", "github")
              .eq("repoOwner", dep.repositoryOwner!)
              .eq("repoName", dep.repositoryName!)
          )
          .first();

        if (project) {
          result.projectId = project._id;
          result.projectStatus = project.status;

          // Get funding pool balance
          const pool = await ctx.db
            .query("fundingPools")
            .withIndex("by_project", (q) => q.eq("projectId", project._id))
            .first();

          if (pool) {
            result.fundingPoolBalance = pool.availableBalance + pool.pendingBalance;
            result.monthlyFunding = pool.totalReceived; // This could be improved with actual monthly calc
          }
        }
      }

      results.push(result);
    }

    return results;
  },
});
