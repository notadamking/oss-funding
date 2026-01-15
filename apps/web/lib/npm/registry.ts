/**
 * NPM Registry Integration
 * Per SPEC.md Section 3 and Section 8
 *
 * Provides package metadata lookup and manifest verification
 * for linking packages to projects.
 */

export interface NpmPackageMetadata {
  name: string;
  version: string;
  description?: string;
  homepage?: string;
  repository?: {
    type?: string;
    url?: string;
    directory?: string;
  };
  maintainers?: Array<{
    name: string;
    email?: string;
  }>;
  keywords?: string[];
  license?: string;
}

export interface NpmRegistryResponse {
  name: string;
  "dist-tags": {
    latest: string;
    [key: string]: string;
  };
  versions: Record<string, NpmPackageMetadata>;
  description?: string;
  homepage?: string;
  repository?: {
    type?: string;
    url?: string;
    directory?: string;
  };
  maintainers?: Array<{
    name: string;
    email?: string;
  }>;
  time?: Record<string, string>;
}

/**
 * Fetch package metadata from NPM registry
 */
export async function fetchNpmPackageMetadata(
  packageName: string
): Promise<{ data?: NpmPackageMetadata; error?: string }> {
  try {
    // Handle scoped packages
    const encodedName = packageName.startsWith("@")
      ? `@${encodeURIComponent(packageName.slice(1))}`
      : encodeURIComponent(packageName);

    const response = await fetch(
      `https://registry.npmjs.org/${encodedName}`,
      {
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return { error: "Package not found on NPM registry" };
      }
      return { error: `NPM registry error: ${response.status}` };
    }

    const data: NpmRegistryResponse = await response.json();
    const latestVersion = data["dist-tags"]?.latest;
    const latestData = latestVersion ? data.versions?.[latestVersion] : null;

    return {
      data: {
        name: data.name,
        version: latestVersion || "unknown",
        description: data.description || latestData?.description,
        homepage: data.homepage || latestData?.homepage,
        repository: data.repository || latestData?.repository,
        maintainers: data.maintainers || latestData?.maintainers,
        keywords: latestData?.keywords,
        license: latestData?.license,
      },
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to fetch package metadata",
    };
  }
}

/**
 * Parse repository URL from package.json repository field
 * Handles various formats:
 * - "github:owner/repo"
 * - "git+https://github.com/owner/repo.git"
 * - "https://github.com/owner/repo"
 * - { type: "git", url: "..." }
 */
export function parseRepositoryUrl(
  repository?: NpmPackageMetadata["repository"] | string
): { owner: string; repo: string; directory?: string } | null {
  if (!repository) return null;

  let url: string;
  let directory: string | undefined;

  if (typeof repository === "string") {
    url = repository;
  } else if (typeof repository === "object") {
    url = repository.url || "";
    directory = repository.directory;
  } else {
    return null;
  }

  // Handle shorthand formats
  if (url.startsWith("github:")) {
    const parts = url.slice(7).split("/");
    if (parts.length >= 2) {
      return {
        owner: parts[0],
        repo: parts[1].replace(/\.git$/, ""),
        directory,
      };
    }
  }

  // Handle git URLs
  const gitMatch = url.match(
    /(?:git\+)?(?:https?:\/\/|git@)github\.com[:/]([^/]+)\/([^/]+?)(?:\.git)?(?:\/?|$)/
  );
  if (gitMatch) {
    return {
      owner: gitMatch[1],
      repo: gitMatch[2],
      directory,
    };
  }

  // Handle plain HTTPS URLs
  const httpsMatch = url.match(/https?:\/\/github\.com\/([^/]+)\/([^/]+)/);
  if (httpsMatch) {
    return {
      owner: httpsMatch[1],
      repo: httpsMatch[2].replace(/\.git$/, ""),
      directory,
    };
  }

  return null;
}

/**
 * Verify that a package's repository field points to a specific project
 */
export async function verifyPackageRepository(
  packageName: string,
  expectedOwner: string,
  expectedRepo: string
): Promise<{ verified: boolean; directory?: string; error?: string }> {
  const result = await fetchNpmPackageMetadata(packageName);

  if (result.error || !result.data) {
    return { verified: false, error: result.error || "No package data" };
  }

  const parsed = parseRepositoryUrl(result.data.repository);

  if (!parsed) {
    return {
      verified: false,
      error: "Package does not have a repository field",
    };
  }

  const matches =
    parsed.owner.toLowerCase() === expectedOwner.toLowerCase() &&
    parsed.repo.toLowerCase() === expectedRepo.toLowerCase();

  return {
    verified: matches,
    directory: parsed.directory,
    error: matches
      ? undefined
      : `Repository mismatch: package points to ${parsed.owner}/${parsed.repo}`,
  };
}

/**
 * Discover packages that might belong to a project
 * by searching NPM for packages with matching repository
 */
export async function discoverPackagesForRepo(
  owner: string,
  repo: string,
  limit: number = 20
): Promise<{ packages: NpmPackageMetadata[]; error?: string }> {
  try {
    // NPM search doesn't support repository search directly,
    // so we search by maintainer (if known) or repo name
    const searchQuery = encodeURIComponent(`${owner} ${repo}`);

    const response = await fetch(
      `https://registry.npmjs.org/-/v1/search?text=${searchQuery}&size=${limit}`,
      {
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      return { packages: [], error: `NPM search error: ${response.status}` };
    }

    const data = await response.json();
    const packages: NpmPackageMetadata[] = [];

    for (const result of data.objects || []) {
      const pkg = result.package;
      const parsed = parseRepositoryUrl(pkg.links?.repository || pkg.repository);

      // Only include packages that actually point to this repo
      if (
        parsed &&
        parsed.owner.toLowerCase() === owner.toLowerCase() &&
        parsed.repo.toLowerCase() === repo.toLowerCase()
      ) {
        packages.push({
          name: pkg.name,
          version: pkg.version,
          description: pkg.description,
          homepage: pkg.links?.homepage,
          repository: pkg.repository,
        });
      }
    }

    return { packages };
  } catch (err) {
    return {
      packages: [],
      error: err instanceof Error ? err.message : "Failed to search NPM",
    };
  }
}
