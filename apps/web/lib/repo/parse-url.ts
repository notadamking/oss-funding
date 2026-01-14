/**
 * Repository URL parsing utilities
 *
 * Supports GitHub and GitLab repository URLs in various formats:
 * - https://github.com/owner/repo
 * - https://github.com/owner/repo.git
 * - git@github.com:owner/repo.git
 * - https://gitlab.com/owner/repo
 * - owner/repo (shorthand, assumes GitHub)
 */

export type RepoProvider = "github" | "gitlab";

export interface ParsedRepo {
  provider: RepoProvider;
  owner: string;
  name: string;
  fullName: string;
  url: string;
}

export interface ParseResult {
  success: true;
  repo: ParsedRepo;
}

export interface ParseError {
  success: false;
  error: string;
}

export type ParseRepoResult = ParseResult | ParseError;

const GITHUB_PATTERNS = [
  // HTTPS URL: https://github.com/owner/repo or https://github.com/owner/repo.git
  /^https?:\/\/(?:www\.)?github\.com\/([^\/]+)\/([^\/\.]+)(?:\.git)?(?:\/.*)?$/,
  // SSH URL: git@github.com:owner/repo.git
  /^git@github\.com:([^\/]+)\/([^\/\.]+)(?:\.git)?$/,
];

const GITLAB_PATTERNS = [
  // HTTPS URL: https://gitlab.com/owner/repo or https://gitlab.com/owner/repo.git
  /^https?:\/\/(?:www\.)?gitlab\.com\/([^\/]+)\/([^\/\.]+)(?:\.git)?(?:\/.*)?$/,
  // SSH URL: git@gitlab.com:owner/repo.git
  /^git@gitlab\.com:([^\/]+)\/([^\/\.]+)(?:\.git)?$/,
];

// Shorthand format: owner/repo (assumes GitHub)
const SHORTHAND_PATTERN = /^([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)$/;

/**
 * Parse a repository URL or shorthand into structured repo info
 */
export function parseRepoUrl(input: string): ParseRepoResult {
  const trimmed = input.trim();

  if (!trimmed) {
    return {
      success: false,
      error: "Please enter a repository URL or owner/repo",
    };
  }

  // Try GitHub patterns
  for (const pattern of GITHUB_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match && match[1] && match[2]) {
      const owner = match[1];
      const name = match[2];
      return {
        success: true,
        repo: {
          provider: "github",
          owner,
          name,
          fullName: `${owner}/${name}`,
          url: `https://github.com/${owner}/${name}`,
        },
      };
    }
  }

  // Try GitLab patterns
  for (const pattern of GITLAB_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match && match[1] && match[2]) {
      const owner = match[1];
      const name = match[2];
      return {
        success: true,
        repo: {
          provider: "gitlab",
          owner,
          name,
          fullName: `${owner}/${name}`,
          url: `https://gitlab.com/${owner}/${name}`,
        },
      };
    }
  }

  // Try shorthand format (assumes GitHub)
  const shorthandMatch = trimmed.match(SHORTHAND_PATTERN);
  if (shorthandMatch && shorthandMatch[1] && shorthandMatch[2]) {
    const owner = shorthandMatch[1];
    const name = shorthandMatch[2];
    return {
      success: true,
      repo: {
        provider: "github",
        owner,
        name,
        fullName: `${owner}/${name}`,
        url: `https://github.com/${owner}/${name}`,
      },
    };
  }

  return {
    success: false,
    error:
      "Invalid repository URL. Please enter a GitHub or GitLab URL (e.g., https://github.com/owner/repo) or shorthand (owner/repo)",
  };
}

/**
 * Validate that a parsed repo has valid owner and name
 */
export function validateParsedRepo(repo: ParsedRepo): string | null {
  if (!repo.owner || repo.owner.length < 1) {
    return "Repository owner is required";
  }

  if (!repo.name || repo.name.length < 1) {
    return "Repository name is required";
  }

  // GitHub/GitLab naming restrictions
  if (repo.owner.startsWith("-") || repo.owner.endsWith("-")) {
    return "Owner name cannot start or end with a hyphen";
  }

  if (repo.name.startsWith("-") || repo.name.endsWith("-")) {
    return "Repository name cannot start or end with a hyphen";
  }

  return null;
}
