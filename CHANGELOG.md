# CHANGELOG.md

All notable changes to the Open Source Sustainability Platform are documented here.

---

## [Unreleased]

### Added

- **2026-01-14:** Implemented Ownership Classification System
  - Added `ownerType`, `ownerName`, `companyType` fields to projects table in Convex schema
  - Owner types: Individual, Community, Company
  - Company types: For-profit, Public benefit, Non-profit
  - Created `OwnershipForm` component for post-claim setup (`/projects/claim/setup`)
  - Created `OwnershipBadge` component displaying ownership type with icon
  - Added `updateOwnership` mutation with audit logging to `convex/projects.ts`
  - Added `ownershipAuditLogs` table for tracking classification changes
  - Per SPEC.md Section 2.2: Ownership Classification

- **2026-01-14:** Implemented Maintainer Sync System
  - Created `convex/maintainerSync.ts` with GitHub collaborators API integration
  - `syncFromGitHub` internal action fetches repository collaborators with write/admin access
  - `processSyncResults` mutation adds new collaborators, flags removed ones
  - `triggerManualSync` mutation for project owners to initiate sync
  - Added `maintainerSyncLogs` table for sync history and audit
  - Added `dailyMaintainerSync` scheduled job in `convex/scheduled.ts`
  - Notifications sent to primary maintainer on changes
  - Per SPEC.md Section 2.3: Maintainer Sync

- **2026-01-14:** Implemented Development Mode for Testing
  - Created `lib/dev-mode.ts` with utilities: `isDevModeEnabled()`, `getDelayedPayoutPeriodMs()`, `getDevModeConfig()`
  - DEV_MODE=true bypasses 7-day delayed payout (reduces to 1 minute)
  - Double-checks NODE_ENV !== "production" for safety
  - Created `/api/dev-mode` endpoint for checking dev mode status
  - Per SPEC.md Section 2.7: Development Mode

- **2026-01-14:** Implemented Packages System (First-Class Entities)
  - Added `packages` table to Convex schema: name, registry, version, linkStatus, projectId, accumulatedFundsCents
  - Added `packageFunding` table for tracking contributions to packages
  - Link statuses: unlinked, pending_verification, verified
  - Created `convex/packages.ts` with full CRUD operations
  - Queries: getByName, getById, listByStatus, listByProject, search, getPackagesWithFunds, getFundingHistory
  - Mutations: upsert, linkToProject, fundPackage
  - Package funding accumulates for unlinked packages, transfers on linking
  - Per SPEC.md Section 3: Packages as First-Class Entities

- **2026-01-14:** Implemented NPM Registry Integration
  - Created `lib/npm/registry.ts` with NPM API client
  - `fetchNpmPackageMetadata()` fetches package info from registry
  - `parseRepositoryUrl()` parses various repo URL formats (string, object, git://, etc.)
  - `verifyPackageRepository()` verifies package.json repository field matches expected repo
  - `discoverPackagesForRepo()` finds NPM packages pointing to a given repository
  - Supports monorepo directory field parsing
  - Created API routes: `/api/packages/[name]`, `/api/packages/discover`, `/api/packages/verify`
  - Per SPEC.md Section 8: NPM Registry Integration

- **2026-01-14:** Implemented Package UI Components and Pages
  - Created `components/packages/package-card.tsx` for package display
  - Created `components/packages/package-list.tsx` for package listing with pagination
  - Created `/app/packages/page.tsx` for browsing all packages
  - Created `/app/packages/[name]/page.tsx` for package detail view
  - Package pages show funding status, link status, repository info
  - Unlinked packages show accumulated funds and claim CTA
  - Linked packages show parent project with inherited ownership

- **2026-01-14:** Implemented Sponsorship Tiers System
  - Added `sponsorshipTiers` table to Convex schema with fields: projectId, name, monthlyCostCents, attentionTokens, expectations, sortOrder, isDefault
  - Created `convex/tiers.ts` with full CRUD operations: listByProject, get, getTierForAmount, initializeDefaults, create, update, remove, reorder
  - Default tiers: Supporter ($5/5 tokens), Bronze ($25/15), Silver ($100/40), Gold ($500/100), Platinum ($2000/300)
  - Tiers auto-initialized when project is claimed via token or OAuth
  - Custom amount sponsorships auto-placed in highest qualifying tier
  - Created UI components: TierCard, TierList, TierEditor, TierManager
  - Per SPEC.md Section 4.2: Sponsorship Tiers

- **2026-01-14:** Implemented Governance Votes System
  - Added `governanceVotes` table with fields: projectId, type, title, description, options, durationDays, visibility, votingMethod, status, results, closesAt
  - Added `voteResponses` table for tracking individual votes with tokensSpent and votingPower
  - Created `convex/governanceVotes.ts` with: create, publish, castVote, closeVote, archive, autoCloseExpiredVotes
  - Vote types: advisory_poll, priority_vote, direction_vote
  - Voting methods: simple_majority, ranked_choice, quadratic
  - Quadratic voting: votingPower = sqrt(tokensSpent)
  - Vote lifecycle: draft -> active -> closed -> archived
  - Created UI components: VoteCard, VoteList, CreateVoteModal, CastVoteModal
  - Per SPEC.md Section 4.8: Governance Votes

- **2026-01-14:** Updated Database Schema for New Features
  - Added `sponsorshipTiers` table for tier configuration
  - Added `governanceVotes` and `voteResponses` tables for governance
  - Updated `sponsorships` table with tierId and tierName fields
  - Updated `votes` table to support "package" target type for package-level tokens
  - Updated `notifications` table with new types: governance_vote_created, governance_vote_closed, tier_modified, maintainer_sync, package_linked, package_discovered

### Changed

- **2026-01-14:** Updated Bounty Creation to PR-Only
  - Removed issue bounty creation option from CreateBountyModal
  - Bounties can now only be created for Pull Requests, not issues
  - Added GitHub API integration to fetch open PRs for dropdown selection
  - PR selection via dropdown instead of manual number entry
  - Updated UI to show PR details including author and draft status
  - Per SPEC.md Section 4.7: PR Review Bounties (Maintainer-Only)
  - Per DECISIONS.md #005: Issue bounties removed to preserve maintainer incentives

- **2026-01-14:** Updated SPEC.md with New Features
  - Added Section 2.3: Maintainer Sync (auto-sync from GitHub collaborators)
  - Added Section 2.7: Development Mode (accelerated claim for testing)
  - Added Section 4.2: Sponsorship Tiers (configurable funding levels)
  - Added Section 4.8: Governance Votes (project owner polls)
  - Updated Section 4.7: PR Review Bounties clarification
  - Added glossary entries for new concepts

- **2026-01-14:** Updated PRD.json with New Features
  - Added features: sponsorship-tiers, governance-votes, maintainer-sync, dev-mode-accelerated-claim, project-page-tiers, scheduled-jobs
  - Updated pr-review-bounties feature with PR-only requirement
  - Added user stories for tier configuration, governance voting, PR bounties
  - Added platform journeys for tier management and governance flows

- **2026-01-13:** Implemented OAuth Verification for Project Claiming
  - Added OAuth verification as a new verification method for instant project claiming
  - Created `/api/github/verify-oauth` endpoint to initiate GitHub OAuth flow with `repo` scope
  - Created `/api/github/verify-callback` endpoint to handle OAuth callback and verify admin access
  - Added `githubCredentials` table to Convex schema for OAuth token storage
  - Added `claimWithOAuth` mutation in `convex/projects.ts` for OAuth-verified claims
  - Updated `/projects/claim/verify` page to show OAuth as the recommended option
  - Updated `/projects/claim/confirm` page with OAuth verification flow UI
  - OAuth verification checks if user has admin access to the repository via GitHub API
  - Instant verification for repository administrators - no file changes needed
  - Per SPEC.md section 2: "OAuth-based access check: Platform verifies admin-level OAuth authorization on the repo."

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
