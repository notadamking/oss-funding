import { NextRequest, NextResponse } from "next/server";
import { fetchNpmPackageMetadata, parseRepositoryUrl } from "@/lib/npm/registry";

interface PackageJson {
  name?: string;
  version?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}

interface DependencyInfo {
  name: string;
  version: string;
  description?: string;
  repositoryOwner?: string;
  repositoryName?: string;
  fundingStatus: "unknown" | "claimed" | "unclaimed";
  isDirect: boolean;
  isDevDependency: boolean;
}

/**
 * Parse GitHub repo URL to extract owner and repo name
 */
function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  // Handle various GitHub URL formats
  const patterns = [
    /github\.com\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/|$)/,
    /^([^/]+)\/([^/]+)$/,  // owner/repo format
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return { owner: match[1], repo: match[2].replace(/\.git$/, "") };
    }
  }
  return null;
}

/**
 * Fetch package.json from a GitHub repository
 */
async function fetchPackageJson(
  owner: string,
  repo: string,
  accessToken?: string
): Promise<{ data?: PackageJson; error?: string }> {
  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github.v3.raw",
      "User-Agent": "oss-funding-platform",
    };

    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/package.json`,
      { headers }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return { error: "No package.json found in repository" };
      }
      if (response.status === 403) {
        return { error: "Rate limited or access denied. Try signing in." };
      }
      return { error: `GitHub API error: ${response.status}` };
    }

    const data = await response.json();
    return { data };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to fetch package.json",
    };
  }
}

/**
 * Enrich dependency with NPM metadata
 */
async function enrichDependency(
  name: string,
  version: string,
  isDirect: boolean,
  isDevDependency: boolean
): Promise<DependencyInfo> {
  const npmResult = await fetchNpmPackageMetadata(name);

  const info: DependencyInfo = {
    name,
    version,
    isDirect,
    isDevDependency,
    fundingStatus: "unknown",
  };

  if (npmResult.data) {
    info.description = npmResult.data.description;

    const repoInfo = parseRepositoryUrl(npmResult.data.repository);
    if (repoInfo) {
      info.repositoryOwner = repoInfo.owner;
      info.repositoryName = repoInfo.repo;
    }
  }

  return info;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { repoUrl, accessToken, includeDevDependencies = false } = body;

    if (!repoUrl) {
      return NextResponse.json(
        { error: "Repository URL is required" },
        { status: 400 }
      );
    }

    // Parse the GitHub URL
    const parsed = parseGitHubUrl(repoUrl);
    if (!parsed) {
      return NextResponse.json(
        { error: "Invalid GitHub repository URL" },
        { status: 400 }
      );
    }

    const { owner, repo } = parsed;

    // Fetch package.json
    const pkgResult = await fetchPackageJson(owner, repo, accessToken);
    if (pkgResult.error || !pkgResult.data) {
      return NextResponse.json(
        { error: pkgResult.error || "Failed to fetch package.json" },
        { status: 400 }
      );
    }

    const packageJson = pkgResult.data;

    // Collect all dependencies
    const allDeps: Array<{ name: string; version: string; isDev: boolean }> = [];

    // Production dependencies
    if (packageJson.dependencies) {
      for (const [name, version] of Object.entries(packageJson.dependencies)) {
        allDeps.push({ name, version, isDev: false });
      }
    }

    // Dev dependencies (optional)
    if (includeDevDependencies && packageJson.devDependencies) {
      for (const [name, version] of Object.entries(packageJson.devDependencies)) {
        allDeps.push({ name, version, isDev: true });
      }
    }

    // Enrich dependencies with NPM metadata (limit concurrent requests)
    const batchSize = 10;
    const dependencies: DependencyInfo[] = [];

    for (let i = 0; i < allDeps.length; i += batchSize) {
      const batch = allDeps.slice(i, i + batchSize);
      const enriched = await Promise.all(
        batch.map((dep) =>
          enrichDependency(dep.name, dep.version, true, dep.isDev)
        )
      );
      dependencies.push(...enriched);
    }

    // Sort by name
    dependencies.sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json({
      repository: { owner, repo },
      projectName: packageJson.name,
      projectVersion: packageJson.version,
      dependencies,
      stats: {
        total: dependencies.length,
        production: dependencies.filter((d) => !d.isDevDependency).length,
        dev: dependencies.filter((d) => d.isDevDependency).length,
        withRepo: dependencies.filter((d) => d.repositoryOwner).length,
      },
    });
  } catch (err) {
    console.error("Dependency scan error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Scan failed" },
      { status: 500 }
    );
  }
}
