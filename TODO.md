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

- [ ] Set up OAuth2 authentication flow
- [ ] Create authentication UI components (login, signup)
- [ ] Implement session management

---

**Next Steps After Completion:**
- Implement GitHub/GitLab OAuth integration
- Create project claiming flow
- Build project pages

---

*Created: 2026-01-13*
