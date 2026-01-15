# DECISIONS.md - Architecture & Implementation Decisions

---

## Decision 001: Monorepo Structure with Turborepo

**Date:** 2026-01-13
**Status:** Accepted

**Context:**
The project requires a web application, documentation site, and shared packages. We need a build system that handles incremental builds efficiently.

**Decision:**
Use Turborepo with Bun as the package manager. The structure includes:
- `apps/web` - Main Next.js application
- `apps/docs` - Documentation site
- `packages/ui` - Shared UI components
- `packages/eslint-config` - Shared ESLint configuration
- `packages/typescript-config` - Shared TypeScript configuration

**Alternatives Considered:**
- Nx: More complex, heavier tooling than needed
- pnpm workspaces alone: Less build optimization
- Separate repositories: More coordination overhead

**Implications:**
- Shared dependencies and configurations across apps
- Faster builds with caching
- Single source of truth for code

---

## Decision 002: Tech Stack Selection

**Date:** 2026-01-13
**Status:** Accepted

**Context:**
SPEC.md defines the required tech stack. We need to validate and finalize these choices.

**Decision:**
Adopt the tech stack as specified:
- **Backend:** TypeScript (Bun) / Effect TS / Convex
- **Database:** Convex (serverless with real-time sync)
- **Job Queues:** Convex Workpools
- **Repository Integration:** GitHub / GitLab APIs
- **Payments:** Stripe
- **Frontend:** React with Next.js, Tailwind CSS v4, ShadCN components
- **Communication:** Convex real-time + SSE
- **Security:** OAuth2, audit logs, RBAC

**Rationale:**
- Convex provides real-time sync, which is crucial for live dashboards and notifications
- Effect TS provides type-safe error handling and observability
- Next.js + ShadCN gives a modern, accessible UI foundation
- Stripe is industry-standard for payments

**Implications:**
- Learning curve for Effect TS patterns
- Convex vendor lock-in for database layer
- Need to manage GitHub/GitLab API rate limits

---

## Decision 003: Feature Implementation Priority

**Date:** 2026-01-13
**Status:** Accepted

**Context:**
The SPEC contains many features. We need to determine implementation order.

**Decision:**
Prioritize implementation in this order:

1. **Infrastructure Layer**
   - Next.js + Tailwind + ShadCN setup
   - Convex database initialization
   - OAuth2 authentication

2. **Core Project Features**
   - Project claiming and ownership
   - Basic project pages
   - Maintainer management

3. **Funding Core**
   - Sponsor accounts
   - Funding flow (incoming, pools)
   - Free Plan manual allocations

4. **Paid Plan Features**
   - Automated allocations
   - Downstream allocations
   - Payout splits

5. **Governance & Bounties**
   - Bounty system
   - Attention tokens
   - Quadratic voting

6. **Advanced Features**
   - Dashboards and visualizations
   - Badges and embeds
   - Advanced notifications

**Rationale:**
- Build foundational infrastructure first
- Core project features enable all other functionality
- Funding is the platform's primary value
- Governance features build on top of funding data

---

## Decision 004: Database Schema Strategy

**Date:** 2026-01-13
**Status:** Accepted

**Context:**
Convex uses a document-based model. We need to design schemas that support real-time sync and the platform's audit requirements.

**Decision:**
Use separate tables for each entity with explicit relationships:
- `users` - User accounts with roles
- `projects` - Project metadata and claim status
- `projectMaintainers` - Join table for project-maintainer relationships
- `sponsors` - Sponsor accounts and tiers
- `sponsorships` - Individual sponsorship records
- `fundingPools` - Current fund balances per project
- `transactions` - Immutable transaction log (audit trail)
- `bounties` - Issue/PR bounties
- `attentionTokens` - Token allocations and usage
- `votes` - Governance voting records

**Rationale:**
- Immutable transaction log ensures audit compliance
- Separate tables allow fine-grained real-time subscriptions
- Explicit join tables support complex role relationships

**Implications:**
- Need to maintain referential integrity in application logic
- Transaction log will grow large over time; may need archiving strategy

---

## Decision 005: Remove Issue Bounties to Preserve Maintainer Incentives

**Date:** 2026-01-13
**Status:** Accepted

**Context:**
The original design included bounties for both issues and pull requests. Issue bounties allowed sponsors to offer monetary rewards for closing specific issues.

**Decision:**
Remove issue bounties entirely. Only PR review bounties remain, and those are:
- Only manageable at the project level
- Only visible/actionable by project maintainers
- Not publicly listable or claimable by external contributors

**Rationale:**
Issue bounties warp maintainer incentives in harmful ways:
1. **Prioritization distortion:** Maintainers may prioritize bounty-backed issues over more important work
2. **Gaming potential:** Easy to game by creating issues then closing them
3. **Community friction:** Creates tension between paid and unpaid contributors
4. **Quality degradation:** Incentivizes quick fixes over thoughtful solutions

PR review bounties remain because:
- They incentivize code review quality, not shipping
- Maintainers control when/how to apply them
- No external visibility means no gaming by outsiders

**What Changes:**
- `/bounties` page removed (no public bounty listing)
- Issue detail pages no longer show bounty creation for issues
- Sponsors can still vote with attention tokens on issues (signals remain advisory)
- PR review bounties remain as a maintainer-only tool at project level

**Alternatives Considered:**
- Capping issue bounty amounts: Still distorts priorities
- Time delays on bounties: Adds complexity without solving core problem
- Maintainer-only issue bounties: Still creates internal prioritization issues

**Implications:**
- Simpler platform with clearer value proposition
- Sponsors influence via attention tokens (advisory) not money (directive)
- Maintainers retain full authority over prioritization
