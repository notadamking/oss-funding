/**
 * Repository metadata fetching utilities
 *
 * Fetches public repository information from GitHub/GitLab APIs
 */

import { type RepoProvider, type ParsedRepo } from "./parse-url";

export interface RepoMetadata {
  id: string;
  name: string;
  fullName: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  defaultBranch: string;
  stars: number;
  forks: number;
  openIssues: number;
  isFork: boolean;
  isArchived: boolean;
  parentRepo: {
    owner: string;
    name: string;
    fullName: string;
  } | null;
  owner: {
    login: string;
    avatarUrl: string;
    type: "User" | "Organization";
  };
  topics: string[];
  license: string | null;
  createdAt: string;
  updatedAt: string;
  pushedAt: string;
}

export interface FetchSuccess {
  success: true;
  metadata: RepoMetadata;
}

export interface FetchError {
  success: false;
  error: string;
  statusCode?: number;
}

export type FetchMetadataResult = FetchSuccess | FetchError;

/**
 * Fetch repository metadata from GitHub's public API
 */
async function fetchGitHubMetadata(
  owner: string,
  name: string
): Promise<FetchMetadataResult> {
  const url = `https://api.github.com/repos/${owner}/${name}`;

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "oss-funding-platform",
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return {
          success: false,
          error: `Repository ${owner}/${name} not found on GitHub`,
          statusCode: 404,
        };
      }
      if (response.status === 403) {
        return {
          success: false,
          error: "GitHub API rate limit exceeded. Please try again later.",
          statusCode: 403,
        };
      }
      return {
        success: false,
        error: `GitHub API error: ${response.status}`,
        statusCode: response.status,
      };
    }

    const data = await response.json();

    return {
      success: true,
      metadata: {
        id: String(data.id),
        name: data.name,
        fullName: data.full_name,
        description: data.description,
        url: data.html_url,
        homepage: data.homepage,
        language: data.language,
        defaultBranch: data.default_branch ?? "main",
        stars: data.stargazers_count,
        forks: data.forks_count,
        openIssues: data.open_issues_count,
        isFork: data.fork,
        isArchived: data.archived,
        parentRepo: data.parent
          ? {
              owner: data.parent.owner.login,
              name: data.parent.name,
              fullName: data.parent.full_name,
            }
          : null,
        owner: {
          login: data.owner.login,
          avatarUrl: data.owner.avatar_url,
          type: data.owner.type,
        },
        topics: data.topics ?? [],
        license: data.license?.spdx_id ?? null,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        pushedAt: data.pushed_at,
      },
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to fetch repository metadata",
    };
  }
}

/**
 * Fetch repository metadata from GitLab's public API
 */
async function fetchGitLabMetadata(
  owner: string,
  name: string
): Promise<FetchMetadataResult> {
  const projectPath = encodeURIComponent(`${owner}/${name}`);
  const url = `https://gitlab.com/api/v4/projects/${projectPath}`;

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "oss-funding-platform",
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return {
          success: false,
          error: `Repository ${owner}/${name} not found on GitLab`,
          statusCode: 404,
        };
      }
      return {
        success: false,
        error: `GitLab API error: ${response.status}`,
        statusCode: response.status,
      };
    }

    const data = await response.json();

    return {
      success: true,
      metadata: {
        id: String(data.id),
        name: data.path,
        fullName: data.path_with_namespace,
        description: data.description,
        url: data.web_url,
        homepage: null,
        language: null, // GitLab doesn't include language in basic API
        defaultBranch: data.default_branch ?? "main",
        stars: data.star_count,
        forks: data.forks_count,
        openIssues: data.open_issues_count ?? 0,
        isFork: !!data.forked_from_project,
        isArchived: data.archived,
        parentRepo: data.forked_from_project
          ? {
              owner: data.forked_from_project.namespace?.path ?? "",
              name: data.forked_from_project.path,
              fullName: data.forked_from_project.path_with_namespace,
            }
          : null,
        owner: {
          login: data.namespace?.path ?? owner,
          avatarUrl: data.avatar_url ?? data.namespace?.avatar_url ?? "",
          type: data.namespace?.kind === "group" ? "Organization" : "User",
        },
        topics: data.topics ?? [],
        license: data.license?.key ?? null,
        createdAt: data.created_at,
        updatedAt: data.last_activity_at,
        pushedAt: data.last_activity_at,
      },
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to fetch repository metadata",
    };
  }
}

/**
 * Fetch repository metadata based on provider
 */
export async function fetchRepoMetadata(
  repo: ParsedRepo
): Promise<FetchMetadataResult> {
  switch (repo.provider) {
    case "github":
      return fetchGitHubMetadata(repo.owner, repo.name);
    case "gitlab":
      return fetchGitLabMetadata(repo.owner, repo.name);
    default:
      return {
        success: false,
        error: `Unsupported provider: ${repo.provider}`,
      };
  }
}
