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

### Features

- **2026-01-13:** Implemented Project Claiming Flow (Phase 1)
  - Created repo URL parsing utilities (`lib/repo/parse-url.ts`)
    - Supports GitHub and GitLab URLs in multiple formats
    - Supports owner/repo shorthand (assumes GitHub)
  - Created repo metadata fetching (`lib/repo/fetch-metadata.ts`)
    - Fetches public repo info from GitHub/GitLab APIs
    - Returns stars, forks, issues, language, topics, license
  - Created `/api/repo` API route for server-side repo lookup
  - Built project claim page (`/projects/claim`)
    - Search input for GitHub/GitLab repo URL
    - Displays repo info card with metadata
    - Fork detection with warning about independent funding
  - Built verification method selection page (`/projects/claim/verify`)
    - Token verification (file in repo) - available
    - PR verification - coming soon (requires GitHub App)
    - OAuth verification - coming soon (requires OAuth config)
    - 7-day delayed payout notice displayed
  - Built claim confirmation page (`/projects/claim/confirm`)
    - Shows verification instructions with token
    - Copy-to-clipboard for token and commands
    - Polls GitHub/GitLab raw file API for verification
    - Success/failure state handling
  - Added ShadCN components: input, label, alert

- **2026-01-13:** Implemented Project Pages (Phase 2)
  - Built project listing page (`/projects`)
    - Grid view of claimed projects from Convex
    - Client-side search filtering
    - Empty state with CTA to claim projects
  - Built project detail page (`/projects/[owner]/[repo]`)
    - Overview tab with status, plan type, platform fee
    - Funding tab with pool balance placeholders
    - Maintainers tab (placeholder)
    - Tabs navigation using ShadCN
    - Handles unclaimed projects with claim CTA
  - Built My Projects page (`/projects/my`)
    - Auth-gated content
    - Empty state for users with no projects
    - Quick actions card

- **2026-01-13:** Implemented Project Funding Tab (Phase 3)
  - Created reusable funding components (`components/funding/`)
    - PoolStats: Displays available, pending, and total received balances
    - TransactionsList: Shows recent funding activity with type badges
    - SponsorModal: Dialog for one-time sponsorship contributions
  - Integrated funding data into project detail page
    - Fetches fundingPool, transactions, and sponsorships from Convex
    - Real-time updates via useQuery hooks
  - Built sponsorship flow UI
    - Preset amount buttons ($5, $10, $25, $50, $100)
    - Custom amount input with validation
    - Platform fee breakdown (3% shown to users)
    - 7-day holding period notice
    - Stripe checkout stub (ready for integration)
  - Added ShadCN dialog component

- **2026-01-13:** Implemented Sponsor Dashboard & Bounty Listing
  - Built sponsor dashboard page (`/sponsor/dashboard`)
    - Summary stats cards (total contributed, active sponsorships, projects supported)
    - Active sponsorships list with project avatars
    - Recent activity timeline
    - Quick actions for navigation
  - Built sponsor settings page (`/sponsor/settings`)
    - Platform fee opt-in toggle (3%)
    - Notification preferences (email, weekly digest)
    - Payment methods placeholder (Stripe stub)
    - Danger zone for cancelling all sponsorships
  - Built bounties listing page (`/bounties`)
    - Lists all open bounties across projects
    - Search filtering by title, project
    - Sort by newest, highest value, expiring soon
    - Bounty cards with amount, status, target type
    - How bounties work explainer section
  - Added `listOpen` query to bounties.ts Convex functions

- **2026-01-13:** Implemented Bounty Creation & Project Integration
  - Created bounty components (`components/bounties/`)
    - CreateBountyModal: Full bounty creation flow with GitHub API integration
    - BountyList: Reusable list component with status badges
    - BountyStats: Summary stats (open count, total value, paid)
  - Added Bounties tab to project detail page
    - Shows open bounties and completed bounties
    - Quick create bounty action
    - Fetches bounties from Convex in real-time
  - CreateBountyModal features:
    - Target type selection (issue or PR)
    - Fetch issue/PR details from GitHub API
    - Preset amounts ($25-$500) + custom amount
    - Expiry date configuration
    - Escrow notice for fund handling
