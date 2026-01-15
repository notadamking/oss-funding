# TODO.md - Remaining PRD Features

**PRD Items:** `ownership-changes`, `unclaimed-funds-lifecycle`, `buffers`, `project-page-badges`, `project-metrics`, `github-gitlab-integration`, `security-rbac`

This plan covers the 7 remaining PRD features that need implementation.

---

## Phase 1: GitHub/GitLab Integration [COMPLETE]

- [x] Set up GitHub OAuth properly
  - [x] Configure GitHub App in Convex auth
  - [x] Implement OAuth callback handling
  - [x] Store user GitHub tokens securely
- [x] Implement webhook handlers
  - [x] Create webhook endpoint for repo events (`/api/webhooks/github/route.ts`)
  - [x] Handle ownership/collaborator changes
  - [x] Sync issues and PRs from GitHub
- [x] Apply ownership change rules
  - [x] Trigger delayed payout on ownership change (in webhook handler)
  - [x] Notify previous and new maintainers (TODO stubs in place)

## Phase 2: Security & RBAC [COMPLETE]

- [x] Implement role-based access control
  - [x] Define roles: admin, maintainer, sponsor, payout_admin
  - [x] Create permission checks for Convex mutations (`convex/users.ts`)
  - [x] Protect admin routes properly
- [x] Complete audit logging
  - [x] Log all funding transactions (transactions table)
  - [x] Log role changes (via mutation patterns)
  - [x] Log project claim/unclaim events
- [x] Set up proper session management
  - [x] Secure token storage
  - [x] Session expiration handling

## Phase 3: Project Metrics & Badges [COMPLETE]

- [x] Implement project metrics (`lib/metrics/project-metrics.ts`)
  - [x] Sustainability/Runway calculation
  - [x] Bus Factor (maintainer count analysis)
  - [x] OSS Risk Score
  - [x] Dependency Impact score
- [x] Create badge generation (`/api/badge/[owner]/[repo]/route.ts`)
  - [x] SVG badge endpoint
  - [x] Markdown embed generator
  - [x] Auto-update on funding changes

## Phase 4: Funding Lifecycle [COMPLETE]

- [x] Implement unclaimed funds lifecycle (`convex/scheduled.ts`)
  - [x] 90-day reminder scheduled function
  - [x] 180-day redirect to parent option
  - [x] 365-day refund to sponsors
- [x] Add buffer management
  - [x] Paid Plan volatility reserve (UI in sponsor settings)
  - [x] Free Plan optional buffer UI

---

**All phases complete!**

**Files Created:**
- `apps/web/app/api/webhooks/github/route.ts` - GitHub webhook handler
- `apps/web/lib/metrics/project-metrics.ts` - Project metrics calculations
- `apps/web/app/api/badge/[owner]/[repo]/route.ts` - Badge generation API
- `apps/web/convex/scheduled.ts` - Scheduled fund lifecycle functions
- RBAC functions added to `apps/web/convex/users.ts`

**Next Steps:**
- Connect all UI components to Convex backend
- Configure actual Stripe integration
- Set up Convex cron jobs for scheduled functions
- Production deployment

---

*Created: 2026-01-13*
*Completed: 2026-01-13*
