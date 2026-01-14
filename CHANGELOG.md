# CHANGELOG.md

All notable changes to the Open Source Sustainability Platform are documented here.

---

## [Unreleased]

### Added

- **2026-01-13:** Initialized project documentation structure
  - Created PRD.json with 38 features extracted from SPEC.md
  - Features organized by category (functional, infrastructure)
  - Each feature includes implementation steps for tracking

- **2026-01-13:** Created initial TODO.md plan
  - Phase 1: Project foundation (Next.js, Tailwind, ShadCN, Effect TS)
  - Phase 2: Convex database setup and schemas
  - Phase 3: Authentication foundation

- **2026-01-13:** Documented architecture decisions in DECISIONS.md
  - Decision 001: Monorepo structure with Turborepo
  - Decision 002: Tech stack selection (per SPEC.md)
  - Decision 003: Feature implementation priority
  - Decision 004: Database schema strategy

### Infrastructure

- Turborepo monorepo initialized with Bun package manager
- Initial project structure: `apps/web`, `apps/docs`, `packages/ui`, `packages/eslint-config`, `packages/typescript-config`
- **2026-01-13:** Initialized Convex for real-time database
  - Added convex dependency to apps/web
  - Generated initial Convex TypeScript types
  - Set up project structure for database schemas

- **2026-01-13:** Completed Phase 1 - Project Foundation
  - Installed Tailwind CSS v4 with @tailwindcss/postcss
  - Configured ShadCN UI components (new-york style, neutral base)
  - Added core components: button, card, avatar, badge, dropdown-menu, navigation-menu, separator, sheet, tabs
  - Created base layout with Header and Footer components
  - Built landing page with hero, features, and CTA sections
  - Set up Effect TS with runtime, error types, and utility functions

- **2026-01-13:** Completed Phase 2 - Convex Database Setup
  - Created comprehensive schema.ts with 11 tables:
    - users: OAuth identity, roles, sponsor tiers, attention tokens
    - projects: repo info, claim status, verification, metrics
    - projectMaintainers: join table with roles and payout splits
    - projectDependencies: upstream/downstream relationships
    - fundingPools: balances per project
    - sponsorships: recurring and one-time commitments
    - transactions: immutable audit log
    - pendingPayouts: delayed payout queue
    - bounties: issue/PR rewards
    - votes: quadratic governance voting
    - notifications: user alerts
  - Created ConvexClientProvider for Next.js integration
  - Implemented Convex functions:
    - projects.ts: listing, claiming, verification flow
    - users.ts: OAuth upsert, roles, notifications
    - funding.ts: pools, transactions, sponsorships
    - bounties.ts: create, claim, payout, cancel

- **2026-01-13:** Completed Phase 3 - Authentication Foundation
  - Installed @convex-dev/auth for OAuth integration
  - Created authentication UI components:
    - SignInButton: GitHub OAuth sign-in button
    - UserButton: User dropdown menu with avatar
  - Created useAuth hook for authentication state
  - Updated Header to show auth state (sign-in or user menu)
  - Documented required environment variables:
    - AUTH_SECRET for session encryption
    - AUTH_GITHUB_ID and AUTH_GITHUB_SECRET for OAuth
