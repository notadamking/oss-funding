# TODO.md - Initial Infrastructure Setup

**PRD Items:** `convex-database-setup`, `nextjs-frontend`, `effect-ts-integration`

This plan focuses on establishing the foundational infrastructure before implementing features.

---

## Phase 1: Project Foundation

- [x] Set up Next.js app with Tailwind CSS v4 in `apps/web`
- [x] Install and configure ShadCN components
- [x] Create base layout with navigation structure
- [x] Set up Effect TS in the project

## Phase 2: Convex Database Setup

- [x] Initialize Convex project and configure with Next.js
- [x] Create initial database schemas:
  - [x] Users schema (maintainers, sponsors, admins)
  - [x] Projects schema (claimed/unclaimed, metadata)
  - [x] Funding schema (pools, allocations, transactions)
  - [x] Bounties schema (issues, PRs, status)
- [x] Set up Convex real-time sync with frontend

## Phase 3: Authentication Foundation

- [x] Set up OAuth2 authentication flow (scaffolding ready, requires env vars)
- [x] Create authentication UI components (SignInButton, UserButton)
- [x] Implement session management (useAuth hook ready)

---

**Configuration Required:**
To enable GitHub OAuth, set these environment variables in Convex dashboard:
- `AUTH_SECRET`: Generate with `openssl rand -base64 32`
- `AUTH_GITHUB_ID`: From GitHub OAuth App
- `AUTH_GITHUB_SECRET`: From GitHub OAuth App

**Next Steps:**
- Configure GitHub OAuth credentials
- Build project claiming flow
- Create project pages

---

*Created: 2026-01-13*
