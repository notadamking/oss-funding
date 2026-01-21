# API Routes Reference

This document describes the Next.js API routes available in the OSS Funding platform.

## Repository Operations

### GET `/api/repo`

Parse and fetch repository metadata.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `url` | string | Yes | Repository URL or `owner/repo` shorthand |

**Response:**
```json
{
  "repo": {
    "provider": "github",
    "owner": "owner",
    "name": "repo",
    "fullName": "owner/repo",
    "url": "https://github.com/owner/repo"
  },
  "metadata": {
    "fullName": "owner/repo",
    "description": "Repository description",
    "stars": 1234,
    "forks": 56,
    "openIssues": 12,
    "language": "TypeScript",
    "license": "MIT",
    "topics": ["react", "typescript"],
    "owner": {
      "login": "owner",
      "avatarUrl": "https://...",
      "type": "User"
    },
    "isFork": false,
    "parentRepo": null,
    "defaultBranch": "main"
  }
}
```

**Error Response:**
```json
{
  "error": "Invalid repository URL format"
}
```

---

### GET `/api/verify-file`

Check if verification file exists in repository.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `provider` | string | Yes | `github` or `gitlab` |
| `owner` | string | Yes | Repository owner |
| `repo` | string | Yes | Repository name |
| `branch` | string | Yes | Branch to check |

**Response:**
```json
{
  "found": true,
  "verification": "token-string-from-file"
}
```

**Error Response:**
```json
{
  "found": false,
  "error": "Verification file not found"
}
```

---

## GitHub OAuth

### GET `/api/github/verify-oauth`

Initiate GitHub OAuth flow for repository admin verification.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `owner` | string | Yes | Repository owner |
| `repo` | string | Yes | Repository name |
| `returnUrl` | string | Yes | URL to redirect after verification |

**Response:**
Redirects to GitHub OAuth authorization page.

---

### GET `/api/github/verify-callback`

Handle GitHub OAuth callback.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `code` | string | Yes | Authorization code from GitHub |
| `state` | string | Yes | State parameter with encoded context |

**Response:**
Redirects to the return URL with verification results.

---

## Package Operations

### GET `/api/packages/[name]`

Get NPM package metadata.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `name` | string | URL-encoded package name (e.g., `@scope%2Fpackage`) |

**Response:**
```json
{
  "name": "@scope/package",
  "version": "1.2.3",
  "description": "Package description",
  "homepage": "https://...",
  "repository": {
    "type": "git",
    "url": "https://github.com/owner/repo",
    "directory": "packages/specific"
  },
  "maintainers": [
    { "name": "maintainer", "email": "email@example.com" }
  ],
  "license": "MIT"
}
```

---

### POST `/api/packages/discover`

Discover packages for a repository.

**Request Body:**
```json
{
  "owner": "repo-owner",
  "repo": "repo-name"
}
```

**Response:**
```json
{
  "packages": [
    {
      "name": "package-name",
      "version": "1.0.0",
      "description": "...",
      "repository": { "url": "..." }
    }
  ]
}
```

---

### POST `/api/packages/verify`

Verify package repository ownership.

**Request Body:**
```json
{
  "packageName": "@scope/package",
  "expectedOwner": "owner",
  "expectedRepo": "repo"
}
```

**Response:**
```json
{
  "verified": true,
  "directory": "packages/specific"
}
```

---

## Dependency Operations

### POST `/api/dependencies/scan`

Scan repository for NPM dependencies.

**Request Body:**
```json
{
  "repoUrl": "owner/repo",
  "accessToken": "optional-github-token",
  "includeDevDependencies": false
}
```

**Response:**
```json
{
  "repository": {
    "owner": "owner",
    "repo": "repo"
  },
  "projectName": "project-name",
  "dependencies": [
    {
      "name": "react",
      "version": "18.2.0",
      "description": "A JavaScript library for building user interfaces",
      "repositoryOwner": "facebook",
      "repositoryName": "react",
      "isDirect": true,
      "isDevDependency": false
    }
  ],
  "stats": {
    "total": 45,
    "production": 30,
    "dev": 15,
    "withRepo": 42
  }
}
```

---

## Development Mode

### GET `/api/dev-mode`

Get current dev mode configuration.

**Response:**
```json
{
  "enabled": true,
  "payoutDelayMs": 60000,
  "payoutDelayDays": 0,
  "warning": "Development mode is enabled. Payout delays are reduced for testing."
}
```

### POST `/api/dev-mode`

Toggle dev mode for a project (dev environment only).

**Request Body:**
```json
{
  "projectId": "project-id",
  "enable": true
}
```

---

## Badges

### GET `/api/badge/[owner]/[repo]`

Generate funding status badge.

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `owner` | string | Repository owner |
| `repo` | string | Repository name |

**Response:**
SVG badge image with funding status.

---

## Webhooks

### POST `/api/webhooks/github`

Handle GitHub webhook events.

**Headers:**
| Header | Description |
|--------|-------------|
| `X-Hub-Signature-256` | Webhook signature for verification |
| `X-GitHub-Event` | Event type |

**Supported Events:**
- `push` - Repository push events
- `repository` - Repository settings changes
- `member` - Collaborator changes

---

## Error Handling

All API routes return consistent error responses:

**400 Bad Request:**
```json
{
  "error": "Missing required parameter: url"
}
```

**401 Unauthorized:**
```json
{
  "error": "Authentication required"
}
```

**403 Forbidden:**
```json
{
  "error": "Insufficient permissions"
}
```

**404 Not Found:**
```json
{
  "error": "Resource not found"
}
```

**500 Internal Server Error:**
```json
{
  "error": "An unexpected error occurred"
}
```

---

## Rate Limiting

API routes that call external services (GitHub, NPM) may be subject to rate limiting:

- **GitHub API**: 60 requests/hour (unauthenticated), 5000/hour (authenticated)
- **NPM Registry**: Generally unlimited for metadata queries

When rate limited, routes return:
```json
{
  "error": "Rate limited. Please try again later.",
  "retryAfter": 3600
}
```
