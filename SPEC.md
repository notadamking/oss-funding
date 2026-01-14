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

---

## 2. Project Claiming & Ownership

- **Claiming a Project:**
  - Only users with **verified administrative access** to a repository (GitHub, GitLab, or other supported VCS) can claim the project.
  - Verification occurs via:
    1. **Token verification:** Platform generates a unique token that the maintainer must add to `.well-known/oss-funding.json` in their repository.
    2. **OAuth-based access check:** Platform verifies admin-level OAuth authorization on the repo (recommended).
  - Once verified, the project is officially registered with the claiming user as **primary maintainer** and optionally others as **maintainers** or **payout admins**.

- **Fork Handling:**
  - Forks are treated as **independent projects**; no inherited funding or badges.

- **Payout Mechanism & Delay:**
  - Upon claiming, projects enter a **delayed payout period** (default: 7 days) before funds are claimable.
  - Purpose: prevent fraud, verify claims, propagate downstream allocations to both claimed and unclaimed dependencies.
  - After delay:
    - **Free / Manual Plan:** maintainers manually initiate payouts.
    - **Paid / Automated Plan:** automated allocation can begin.
  - Payouts can be split among maintainers (Paid Plan only) with optional **max payout per period**.
  - All changes to allocations, splits, or governance are **logged and auditable**, with notifications to maintainers and sponsors.

- **Ownership Changes:**
  - Tracked via GitHub/GitLab webhooks or OAuth events.
  - If ownership changes, delayed payout applies to any held funds.
  - Notifications sent to previous and new maintainers.

---

## 3. Sponsorships

- **Funding Targets:**
  - Sponsors can fund:
    1. Individual projects (explicitly claimed)
    2. Repo dependencies (manual or automated)
  - Abstract categories of projects **cannot** be funded.

- **Platform Coordination Fee:**
  - Sponsors are **automatically opted-in** to a platform coordination fee (default 3%).
  - Project owners can **opt-in** to a 3% fee to support platform operations.
  - If both sponsor and project opt-in, the **total remains 3% from the sponsor**.

- **Sponsor Account & Repo Linking:**
  - Sponsors can link GitHub/GitLab repos to view:
    - Dependency graph
    - Sustainability risk per dependency
    - Underfunded dependencies for automated funding (Paid Plan)

- **Recurring & One-Time Contributions:**
  - Paid Plan allows automated allocation to claimed/unclaimed dependencies.
  - Free Plan contributions are manually allocated by maintainers.
  - Recurring plans **do not allow buffer management**.

- **Downstream Allocation:**
  - Paid projects can allocate a **percentage of incoming funds to all dependencies**, including unclaimed ones eligible to “join to claim.”
  - Allocation considers underfunding, number of maintainers, and historical contributions.

- **PR Review Bounties (Maintainer-Only):**
  - PR bounties incentivize **review/acknowledgment**, not merging.
  - Bounties are only visible and manageable by project maintainers.
  - No public bounty listings; external contributors cannot claim bounties.
  - **Note:** Issue bounties have been removed to preserve maintainer incentive alignment (see DECISIONS.md #005).

- **Governance Signals / Advisory Voting:**
  - Sponsors provide input on priorities using **quadratic voting weighted by $ contribution**.
  - **Attention tokens:**
    - Allocated monthly per sponsor tier
    - Can be spent once per month on issues, PRs, or advisory votes
    - Reset monthly, do not roll over
  - Maintainers retain full authority to act; signals are advisory.

- **Notifications & Transparency:**
  - Sponsors notified when: new funds allocated, unclaimed projects claimable, bounties or votes updated.
  - Maintainers notified when: new funds arrive, governance signals change, or downstream allocations occur.
  - All actions are auditable.

- **Paid Plan Sponsor Features:**
  - Automated allocations to dependencies
  - Dashboards with advisory analytics and sustainability metrics
  - Historical pledge tracking and audit reports

---

## 4. Funding Flow & Payouts

- **Incoming Funds:**
  - Credited to project fund pool upon receipt.
  - Unclaimed projects: funds remain **pending allocation**, visible to sponsors.

- **Delayed Payout Mechanism:**
  - Default delay: 7 days.
  - After delay:
    - Free / Manual Plan: maintainers claim manually
    - Paid / Automated Plan: automated allocation begins

- **Allocation Rules:**
  - **Free / Manual Plan:** manual distribution, no predefined splits, optional manual buffer.
  - **Paid / Automated Plan:**
    - Predefined splits among maintainers (%, max payout per period)
    - Automatic downstream allocation to all dependencies, claimed or unclaimed
    - Algorithm considers underfunding, maintainers, historical contributions
    - Fully auditable

- **Unclaimed Funds:**
  - 90 days: reminder to maintainers
  - 180 days: may redirect **to parent project only**, if funds originated from parent
  - 365 days: refund to sponsors or OSS fund

- **Buffers:**
  - Minimal optional reserve for volatility smoothing (Paid Plan)
  - Free Plan may use optional manual small buffers

- **Notifications & Dashboards:**
  - Maintainers: incoming funds, pending allocations, downstream allocation changes
  - Sponsors: unclaimed funds, downstream allocations, refunds
  - Dashboards show: total funds, allocations, downstream impact, pending/unclaimed funds

---

## 5. Project Pages

Each project has a **Project Page** serving as a hub for maintainers, sponsors, and contributors.

### 5.1 Overview

- Project name, description, repository link, tags, topics
- Status indicators: active, archived, forked, claimed/unclaimed
- Key badges and embeds: funding, sponsors, bus factor, OSS risk, sponsored issues, dependency impact
- Maintainers: primary/secondary roles, contact info, notification prefs
- Funding summary: total received, current pool, historical timeline
- Sponsor summary: active sponsors, contribution amounts, recurring vs. one-time, advisory signals

### 5.2 Sub-Pages & Tabs

- **Issues:**
  - All repo issues; shows attention tokens, status (open/merged/closed)
  - Sponsors can vote with attention tokens (advisory signals); maintainers see allocated attention tokens
  - **Note:** Issue bounties removed to preserve maintainer incentive alignment
- **Pull Requests:**
  - All PRs; shows attention tokens and status
  - Maintainers can create PR review bounties (maintainer-only, not publicly listed)
  - Maintainers see allocated $ and tokens; track PR status for bounty eligibility
- **Funding & Allocation:**
  - Pool balance, downstream allocations (claimed/unclaimed dependencies)
  - Predefined splits and max payouts (Paid Plan)
- **Governance / Advisory Signals:**
  - Quadratic voting results
  - Attention token heatmaps
- **PR Review Bounties (Maintainer View Only):**
  - Active/completed PR review bounties (visible only to maintainers)
  - Status of funds and expiry
- **Badges & Embeds:**
  - Main embed with high-value metrics:
    - Sustainability: Funded months runway
    - Bus Factor
    - OSS Risk Score
    - Sponsored issues available
    - Dependency impact
  - Secondary badges: total funding, sponsors, sponsored issues, monthly contributions
  - Auto-updated SVG/Markdown; links to project page

### 5.3 Notifications & Alerts

- Maintainers: new funds, pending allocations, bounties, downstream allocation changes
- Sponsors: fund allocation, bounty eligibility, attention token updates
- Audit trail visible on dashboards

### 5.4 Dashboards & Visualizations

- Funding dashboards: pool balance, payout splits, downstream allocations, historical contributions
- Governance dashboards: quadratic voting, attention token heatmaps
- PR Review Bounty dashboards (maintainer-only): active/completed, expiry countdowns

### 5.5 Project Metrics Examples

- **Sustainability / Runway:** current pool ÷ avg monthly spend (e.g., $8400 ÷ $1000 → 8.4 months)
- **Bus Factor:** number of critical maintainers; ⚠️ if ≤1
- **OSS Risk Score (conceptual):** weighted sum of funding, maintainers, activity → Low/Medium/High
- **Dependency Impact:** number of dependent projects funded by sponsoring this project
- **Maintainer Activity Score:** recent commits, merged PRs, issue resolutions; publicly visible

---

## 6. Tech Stack

- **Backend:** TypeScript (Bun) / Effect TS / Convex
- **Database:** Convex (Postgres Sync Platform) [https://docs.convex.dev/quickstart/nextjs]
- **Job Queues:** Convex Workpools
- **Repository Integration:** GitHub / GitLab for claims, repo linking, issue/PR sync
- **Payments:** Stripe
- **Frontend:** React with NextJS, Tailwind CSS v4, and ShadCN components
- **Communication:** Convex tasks and SSE between front-end and back-end
- **Security:** OAuth2, audit logs, observability/tracing via Effect TS, RBAC

---

## 7. LLM Coding Agent Principles

- Respect OSS norms; maintainers retain authority
- All monetary flows auditable and reversible
- Automate allocation only for Paid Plan
- Defaults conservative: no auto-skimming, no auto-claims
- Governance signals advisory; maintainers can veto
- Treat project as the economic unit, not individuals

---

**End of SPEC.md**
