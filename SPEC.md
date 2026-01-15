# SPEC.md: Open Source Sustainability Platform

## 1. Project Overview

**Goal:**
Create a platform to sustainably fund, coordinate, and manage open source software (OSS) projects. The platform combines sponsorship management, automated dependency funding, soft governance, and issue/PR-level bounties. It enables both individual and corporate sponsors to fund OSS intelligently while preserving maintainer control and OSS norms.

**Core Principles:**

1. Trust-first: maintainers retain authority; platform coordinates, never dictates.
2. Transparency: all allocations, buffers, and funding are auditable and visible.
3. Automation optionality: free/manual plan for simplicity; paid/automated plan for advanced features.
4. Separation of powers: ownership, governance, and payout roles are distinct.
5. Soft expectations: set forward by maintainers, not contractual obligations.

**Key Concepts:**

- **Project:** A repository (GitHub, GitLab, etc.) that can be claimed and verified by maintainers. Projects are the primary economic unit for funding and governance.
- **Package:** A published artifact (e.g., NPM package) that can be linked to a project via manifest verification. Packages can accumulate funding independently but funds are attributed to the linked project upon verification.

---

## 2. Project Claiming & Ownership

### 2.1 Claiming a Project

- Only users with **verified administrative access** to a repository (GitHub, GitLab, or other supported VCS) can claim the project.
- Verification occurs via:
  1. **Token verification:** Platform generates a unique token that the maintainer must add to `.well-known/oss-funding.json` in their repository.
  2. **OAuth-based access check:** Platform verifies admin-level OAuth authorization on the repo (recommended).
- Once verified, the project is officially registered with the claiming user as **primary maintainer** and optionally others as **maintainers** or **payout admins**.

### 2.2 Ownership Classification

During the claim process, project owners must provide ownership classification:

- **Project Owner Type** (required):
  - **Individual:** A single person maintaining the project
  - **Community:** A group of maintainers without formal organizational structure
  - **Company:** A legal entity (corporation, LLC, etc.)

- **Owner Information** (required):
  - For Individual: Name of the maintainer
  - For Community: Community/organization name
  - For Company: Legal entity name

- **Company Type** (required if Owner Type is Company):
  - **For-profit:** Standard commercial corporation
  - **Public benefit:** Public benefit corporation (PBC) or B-Corp
  - **Non-profit:** 501(c)(3) or equivalent non-profit organization

Ownership classification is:
- Displayed on project pages and badges
- Used for transparency in governance and funding dashboards
- Visible to sponsors when making funding decisions
- Logged and auditable; changes require re-verification

### 2.3 Maintainer Sync

- **Automatic Maintainer Discovery:**
  - Maintainers are automatically pulled from GitHub repository collaborators with write or admin access.
  - Sync occurs **daily** via scheduled job for all claimed projects.
  - Initial sync happens immediately upon project claim.

- **Maintainer Roles:**
  - **Primary Maintainer:** The user who claimed the project; has full administrative control.
  - **Maintainer:** GitHub collaborators with write/admin access; can manage bounties and view funding.
  - **Payout Admin:** Designated users who can initiate payouts (assigned manually by primary maintainer).

- **Sync Behavior:**
  - New GitHub collaborators are automatically added as maintainers.
  - Removed GitHub collaborators are flagged for review (not automatically removed to prevent accidental lockout).
  - Primary maintainer receives notifications when maintainer list changes.

### 2.4 Fork Handling

- Forks are treated as **independent projects**; no inherited funding, badges, or ownership classification.

### 2.5 Payout Mechanism & Delay

- Upon claiming, projects enter a **delayed payout period** (default: 7 days) before funds are claimable.
- Purpose: prevent fraud, verify claims, propagate downstream allocations to both claimed and unclaimed dependencies.
- After delay:
  - **Free / Manual Plan:** maintainers manually initiate payouts.
  - **Paid / Automated Plan:** automated allocation can begin.
- Payouts can be split among maintainers (Paid Plan only) with optional **max payout per period**.
- All changes to allocations, splits, or governance are **logged and auditable**, with notifications to maintainers and sponsors.

### 2.6 Ownership Changes

- Tracked via GitHub/GitLab webhooks or OAuth events.
- If ownership changes, delayed payout applies to any held funds.
- Ownership classification changes require re-verification.
- Notifications sent to previous and new maintainers.

### 2.7 Development Mode

For testing and development purposes:

- **Accelerated Claim Period:** In dev mode, the 7-day delayed payout period can be reduced or bypassed entirely.
- **Dev Mode Indicators:** Projects claimed in dev mode are clearly marked and cannot receive real funds.
- **Feature Testing:** Allows developers to test project owner features (tiers, governance, bounties) without waiting for the standard delay.
- **Configuration:** Dev mode is enabled via environment variable (`DEV_MODE=true`) and is never available in production.

---

## 3. Packages

Packages are **published artifacts** (e.g., NPM packages) that are distinct from projects (repos). This section defines how packages interact with the platform.

### 3.1 Packages as First-Class Entities

- Packages can exist in the following states:
  - **Unclaimed & Unlinked:** Package exists in a registry but is not linked to any project. Can accumulate funding.
  - **Linked & Verified:** Package is linked to a verified project via manifest verification. Funding is attributed to the parent project.

- Packages **cannot** independently claim funds; funds are only claimable through a verified project.

- **Supported Package Ecosystems:**
  - **NPM** (initial support): Verification via `package.json` fields
  - Additional ecosystems (PyPI, Cargo, RubyGems, Go modules) may be added in future versions.

### 3.2 Package Funding

- Sponsors can fund packages directly, even if unclaimed/unlinked.
- Funds accumulated by an unlinked package remain in a **pending state** until the package is linked to a verified project.
- Upon linking, all accumulated funds are attributed to the parent project's fund pool.
- Unclaimed package fund rules follow the same timeline as unclaimed project funds (see Section 4).

### 3.3 Project-Package Linking

**Linking Rules:**

- Project (repo) verification via OAuth remains **unchanged**.
- Packages may only be linked to a project by the **project owner** (primary maintainer).
- Linking is verified via **manifest metadata** in the latest published release:
  - **NPM:** `repository` field in `package.json` must match the project's repository URL. Optional `directory` field for monorepo support.
- Packages discovered by the platform with manifest metadata pointing to an existing verified project are **recommended** for linking on the Project Packages page.
- Once verified, the package receives **verified status** for the linked project.

**Effects of Linking:**

- Funding accumulated to the package is attributed to the parent project's fund pool.
- Attention tokens can be assigned by sponsors to linked packages (in addition to issues and PRs).
- Package dependencies are treated as project dependencies for downstream funding purposes.
- Risk metrics for the package are inherited from the parent project.
- Packages inherit **ownership classification** from the linked project.

### 3.4 Monorepo Support

- A single project can have **multiple linked packages** (common in monorepos).
- All linked packages contribute to a **single project-level fund pool**; maintainers decide internal allocation.
- The `directory` field in manifest metadata identifies which subdirectory contains the package source.

---

## 4. Sponsorships

### 4.1 Funding Targets

Sponsors can fund:
1. **Projects** (explicitly claimed repos)
2. **Packages** (published artifacts, linked or unlinked)
3. **Project dependencies** (manual or automated, derived from linked packages)

Abstract categories of projects **cannot** be funded.

### 4.2 Sponsorship Tiers

Project owners can configure **sponsorship tiers** to define funding levels with associated benefits:

**Tier Configuration (by Project Owner):**

- **Tier Name:** Display name for the tier (e.g., "Bronze", "Silver", "Gold", "Platinum")
- **Monthly Cost:** Minimum monthly contribution to qualify for the tier
- **Attention Tokens:** Number of attention tokens allocated monthly to sponsors at this tier
- **Maintainer Expectations:** Soft expectations set by maintainers (not contractual obligations). Examples:
  - Response time targets for issues/PRs
  - Priority support channels (e.g., Discord, email)
  - Recognition (README mention, website listing)
  - Access to roadmap discussions
  - Early access to features or releases

**Platform Defaults:**

The platform provides sensible default tiers that project owners can customize:

| Tier | Monthly Cost | Attention Tokens | Default Expectations |
|------|--------------|------------------|---------------------|
| Supporter | $5 | 5 | Community recognition |
| Bronze | $25 | 15 | README mention |
| Silver | $100 | 40 | Priority issue triage |
| Gold | $500 | 100 | Direct maintainer contact |
| Platinum | $2000 | 300 | Roadmap input, dedicated support |

**Sponsor Selection:**

- Sponsors select a tier or enter a **custom amount**.
- Custom amounts automatically place sponsors in the **highest tier with a cost at or below** their contribution.
- Example: A $150/month sponsor selecting custom amount is placed in the Silver tier ($100).
- Sponsors can also explicitly select a lower tier if they prefer fewer expectations.
- Tier placement determines attention token allocation and displayed expectations.

**Tier Management:**

- Project owners can add, edit, or remove tiers at any time.
- Changes to tiers do not affect existing sponsorships until renewal.
- Sponsors are notified when tiers they subscribe to are modified.

### 4.3 Platform Coordination Fee

- Sponsors are **automatically opted-in** to a platform coordination fee (default 3%).
- Project owners can **opt-in** to a 3% fee to support platform operations.
- If both sponsor and project opt-in, the **total remains 3% from the sponsor**.

### 4.4 Sponsor Account & Repo Linking

Sponsors can link GitHub/GitLab repos to view:
- Dependency graph (derived from linked packages)
- Sustainability risk per dependency
- Underfunded dependencies for automated funding (Paid Plan)

### 4.5 Recurring & One-Time Contributions

- Paid Plan allows automated allocation to claimed/unclaimed dependencies.
- Free Plan contributions are manually allocated by maintainers.
- Recurring plans **do not allow buffer management**.

### 4.6 Downstream Allocation

- Paid projects can allocate a **percentage of incoming funds to all dependencies**, including unclaimed ones eligible to "join to claim."
- Dependencies are identified via linked packages and their dependency trees.
- Allocation considers underfunding, number of maintainers, and historical contributions.

### 4.7 PR Review Bounties (Maintainer-Only)

- PR bounties incentivize **review/acknowledgment**, not merging.
- Bounties can **only be created for Pull Requests**, not issues.
- Bounty creation UI loads **open PRs from GitHub** to populate the PR selection dropdown.
- Bounties are only visible and manageable by project maintainers.
- No public bounty listings; external contributors cannot claim bounties.
- **Note:** Issue bounties have been removed to preserve maintainer incentive alignment (see DECISIONS.md #005).

### 4.8 Governance Votes

Project owners can create and manage **governance votes** for their projects:

**Vote Creation:**

- Only **project owners** (primary maintainer) can create governance votes.
- Vote types:
  - **Advisory Poll:** Non-binding signal gathering from sponsors
  - **Priority Vote:** Rank issues/features by sponsor priority
  - **Direction Vote:** Choose between strategic options

**Vote Configuration:**

- **Title:** Clear description of what is being voted on
- **Description:** Detailed context and implications of each option
- **Options:** 2-10 voting options
- **Duration:** How long the vote remains open (default: 7 days, max: 30 days)
- **Visibility:** Public (all can see results) or Sponsor-only (only sponsors see results)
- **Voting Method:** Simple majority, ranked choice, or quadratic voting

**Voting Mechanics:**

- Sponsors vote using **attention tokens** and/or **contribution-weighted votes**.
- Quadratic voting applies: voting power = sqrt(tokens/contribution spent).
- Each sponsor can vote once per governance vote.
- Results are calculated and displayed in real-time.

**Vote Lifecycle:**

- **Draft:** Vote is being configured, not yet visible.
- **Active:** Vote is open for sponsor participation.
- **Closed:** Voting period has ended, results are final.
- **Archived:** Historical vote, still viewable for reference.

**Maintainer Authority:**

- All governance votes are **advisory only**.
- Maintainers retain full authority to act (or not act) on vote results.
- Vote results and maintainer decisions are logged for transparency.

### 4.9 Governance Signals / Advisory Voting

- Sponsors provide input on priorities using **quadratic voting weighted by $ contribution**.
- Voting weight may be displayed differently based on project ownership classification (e.g., corporate sponsors funding corporate-owned projects).
- **Attention tokens:**
  - Allocated monthly per sponsor tier (see Section 4.2)
  - Can be spent once per month on issues, PRs, linked packages, or advisory votes
  - Reset monthly, do not roll over
- Maintainers retain full authority to act; signals are advisory.

### 4.10 Notifications & Transparency

- Sponsors notified when: new funds allocated, unclaimed projects/packages claimable, bounties or votes updated, packages linked to projects, governance votes created or concluded.
- Maintainers notified when: new funds arrive, governance signals change, downstream allocations occur, packages are recommended for linking, or maintainer list changes.
- All actions are auditable.

### 4.11 Paid Plan Sponsor Features

- Automated allocations to dependencies
- Dashboards with advisory analytics and sustainability metrics
- Historical pledge tracking and audit reports
- Package-level attention token allocation

---

## 5. Funding Flow & Payouts

### 5.1 Incoming Funds

- **Project funding:** Credited to project fund pool upon receipt.
- **Package funding:** Credited to package pending pool; attributed to project fund pool upon linking.
- **Unclaimed projects/packages:** Funds remain **pending allocation**, visible to sponsors.

### 5.2 Delayed Payout Mechanism

- Default delay: 7 days.
- After delay:
  - Free / Manual Plan: maintainers claim manually
  - Paid / Automated Plan: automated allocation begins

### 5.3 Allocation Rules

- **Free / Manual Plan:** manual distribution, no predefined splits, optional manual buffer.
- **Paid / Automated Plan:**
  - Predefined splits among maintainers (%, max payout per period)
  - Automatic downstream allocation to all dependencies (identified via linked packages), claimed or unclaimed
  - Algorithm considers underfunding, maintainers, historical contributions
  - Fully auditable

### 5.4 Unclaimed Funds

Applies to both unclaimed projects and unlinked packages:
- 90 days: reminder to maintainers (projects) or notification to potential claimants (packages)
- 180 days: may redirect **to parent project only**, if funds originated from parent
- 365 days: refund to sponsors or OSS fund

### 5.5 Buffers

- Minimal optional reserve for volatility smoothing (Paid Plan)
- Free Plan may use optional manual small buffers

### 5.6 Notifications & Dashboards

- Maintainers: incoming funds, pending allocations, downstream allocation changes, package linking recommendations
- Sponsors: unclaimed funds, downstream allocations, refunds, package funding attribution
- Dashboards show: total funds, allocations, downstream impact, pending/unclaimed funds, package funding breakdown

---

## 6. Project Pages

Each project has a **Project Page** serving as a hub for maintainers, sponsors, and contributors.

### 6.1 Overview

- Project name, description, repository link, tags, topics
- **Ownership classification:** Owner type (Individual/Community/Company), owner name, company type if applicable
- Status indicators: active, archived, forked, claimed/unclaimed
- Key badges and embeds: funding, sponsors, bus factor, OSS risk, sponsored issues, dependency impact
- Maintainers: primary/secondary roles, contact info, notification prefs (auto-synced from GitHub)
- Funding summary: total received (including attributed package funding), current pool, historical timeline
- Sponsor summary: active sponsors, contribution amounts, recurring vs. one-time, advisory signals
- **Sponsorship tiers:** Available tiers with costs, token allocations, and expectations
- **Linked packages:** Count and verification status

### 6.2 Sub-Pages & Tabs

- **Issues:**
  - All repo issues; shows attention tokens, status (open/merged/closed)
  - Sponsors can vote with attention tokens (advisory signals); maintainers see allocated attention tokens
  - **Note:** Issue bounties removed to preserve maintainer incentive alignment

- **Pull Requests:**
  - All PRs; shows attention tokens and status
  - Maintainers can create PR review bounties (maintainer-only, not publicly listed)
  - Bounty creation loads open PRs from GitHub for selection
  - Maintainers see allocated $ and tokens; track PR status for bounty eligibility

- **Packages:**
  - **For Maintainers:**
    - List of linked packages with verified status
    - Recommended packages (discovered via manifest metadata) awaiting linking
    - Package linking management interface
    - Per-package funding breakdown (attributed to project pool)
  - **For Sponsors:**
    - List of linked packages with verification status
    - Ability to assign attention tokens to specific packages
    - Package-level funding history

- **Funding & Allocation:**
  - Pool balance (including attributed package funding), downstream allocations (claimed/unclaimed dependencies)
  - Predefined splits and max payouts (Paid Plan)
  - Package funding attribution breakdown

- **Sponsorship Tiers (Maintainer View):**
  - Tier configuration interface
  - Add/edit/remove tiers
  - Set costs, token allocations, and expectations per tier
  - Preview how tiers appear to sponsors

- **Governance:**
  - **For Maintainers:**
    - Create and manage governance votes
    - View vote results and participation metrics
    - Archive completed votes
  - **For Sponsors:**
    - View active governance votes
    - Cast votes using attention tokens
    - View historical vote results
  - Quadratic voting results
  - Attention token heatmaps (including package-targeted tokens)
  - Ownership classification context for voting weight display

- **PR Review Bounties (Maintainer View Only):**
  - Active/completed PR review bounties (visible only to maintainers)
  - Create bounty: select from open PRs loaded from GitHub
  - Status of funds and expiry

- **Badges & Embeds:**
  - Main embed with high-value metrics:
    - Sustainability: Funded months runway
    - Bus Factor
    - OSS Risk Score
    - Sponsored issues available
    - Dependency impact
    - **Ownership type badge**
    - **Linked packages count**
  - Secondary badges: total funding, sponsors, sponsored issues, monthly contributions, ownership classification
  - Auto-updated SVG/Markdown; links to project page

### 6.3 Notifications & Alerts

- Maintainers: new funds, pending allocations, bounties, downstream allocation changes, package linking recommendations, maintainer sync updates, governance vote results
- Sponsors: fund allocation, bounty eligibility, attention token updates, package funding attribution, tier changes, governance votes
- Audit trail visible on dashboards

### 6.4 Dashboards & Visualizations

- Funding dashboards: pool balance, payout splits, downstream allocations, historical contributions, package funding breakdown
- Governance dashboards: quadratic voting, attention token heatmaps (including package-level), vote participation metrics
- PR Review Bounty dashboards (maintainer-only): active/completed, expiry countdowns
- Sponsorship tier analytics: sponsors per tier, tier revenue breakdown
- Ownership context displayed on relevant dashboards

### 6.5 Project Metrics Examples

- **Sustainability / Runway:** current pool / avg monthly spend (e.g., $8400 / $1000 = 8.4 months)
- **Bus Factor:** number of critical maintainers; warning if <=1
- **OSS Risk Score (conceptual):** weighted sum of funding, maintainers, activity -> Low/Medium/High
- **Dependency Impact:** number of dependent projects funded by sponsoring this project (calculated via linked packages)
- **Maintainer Activity Score:** recent commits, merged PRs, issue resolutions; publicly visible
- **Linked Packages:** count of verified linked packages

---

## 7. Package Pages

Each package has a **Package Page** providing visibility into its funding and linkage status.

### 7.1 Overview

- Package name, version, registry (e.g., NPM)
- **Link status:** Unlinked, Pending verification, or Verified (with link to parent project)
- Repository link (from manifest metadata, if available)
- Funding summary:
  - Pre-link accumulated funding (if any)
  - Post-link contributions (attributed to parent project)
  - Total funding received

### 7.2 Linked Package Details

For packages linked to a verified project:

- Parent project link and ownership classification (inherited)
- Verification timestamp
- Attention tokens assigned to this package
- Risk metrics (inherited from parent project)
- Dependency tree (child packages/dependencies)

### 7.3 Unlinked Package Details

For packages not yet linked to a project:

- Accumulated funding (pending attribution)
- Manifest metadata analysis (detected repository, if any)
- Call-to-action for potential claimants
- Countdown timers for unclaimed fund milestones (90/180/365 days)

---

## 8. Tech Stack

- **Backend:** TypeScript (Bun) / Effect TS / Convex
- **Database:** Convex (Postgres Sync Platform) [https://docs.convex.dev/quickstart/nextjs]
- **Job Queues:** Convex Workpools
- **Scheduled Jobs:** Daily maintainer sync, unclaimed fund reminders, governance vote closure
- **Repository Integration:** GitHub / GitLab for claims, repo linking, issue/PR sync, maintainer discovery
- **Package Registry Integration:** NPM for package metadata and manifest verification
- **Payments:** Stripe
- **Frontend:** React with NextJS, Tailwind CSS v4, and ShadCN components
- **Communication:** Convex tasks and SSE between front-end and back-end
- **Security:** OAuth2, audit logs, observability/tracing via Effect TS, RBAC

---

## 9. LLM Coding Agent Principles

- Respect OSS norms; maintainers retain authority
- All monetary flows auditable and reversible
- Automate allocation only for Paid Plan
- Defaults conservative: no auto-skimming, no auto-claims
- Governance signals advisory; maintainers can veto
- Treat project as the economic unit, not individuals
- Packages are artifacts linked to projects; funding flows through projects

---

## 10. Glossary

- **Project:** A repository (GitHub, GitLab, etc.) that can be claimed and verified. The primary economic unit.
- **Package:** A published artifact (e.g., NPM package) that can be funded and linked to a project.
- **Linked Package:** A package verified to belong to a project via manifest metadata.
- **Unlinked Package:** A package that exists in a registry but is not yet linked to a verified project.
- **Ownership Classification:** The categorization of a project's owner (Individual, Community, or Company).
- **Manifest Verification:** The process of verifying a package belongs to a project by checking registry metadata (e.g., `repository` field in `package.json`).
- **Fund Pool:** The accumulated funds for a project, including attributed package funding.
- **Pending Funds:** Funds accumulated by an unlinked package, awaiting attribution to a project.
- **Sponsorship Tier:** A funding level defined by project owners with associated costs, token allocations, and soft expectations.
- **Governance Vote:** A poll or vote created by project owners to gather advisory input from sponsors.
- **Attention Tokens:** Monthly-allocated tokens sponsors use to signal priorities on issues, PRs, packages, or votes.

---

**End of SPEC.md**
