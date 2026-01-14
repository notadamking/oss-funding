# TODO.md - Project Claiming & Project Pages

**PRD Items:** `project-claiming-ownership`, `project-page-overview`, `project-page-funding`

This plan focuses on implementing the core project claiming flow and basic project pages.

---

## Phase 1: Project Claiming Flow ✓

- [x] Create project search/discovery UI
  - [x] Search input for GitHub/GitLab repo URL
  - [x] Fetch repo metadata from provider API
  - [x] Display repo info for confirmation
- [x] Implement verification method selection
  - [x] Token verification option (add file to repo)
  - [ ] PR verification option (merge platform PR) - requires GitHub App
  - [ ] OAuth verification option (admin access check) - requires OAuth config
- [x] Create claim confirmation page
  - [x] Show verification instructions
  - [x] Poll for verification completion
  - [x] Handle claim success/failure states
- [x] Implement 7-day delayed payout notice

## Phase 2: Project Pages ✓

- [x] Create project listing page (`/projects`)
  - [x] Grid/list view of claimed projects
  - [x] Search and filter functionality
  - [ ] Pagination (deferred - not needed until many projects)
- [x] Create project detail page (`/projects/[owner]/[repo]`)
  - [x] Project overview section
  - [x] Funding summary (pool balance, sponsors)
  - [x] Maintainer list (placeholder)
  - [x] Status indicators (claimed, plan type)
- [x] Create "My Projects" page (`/projects/my`)
  - [x] List user's maintained projects (placeholder until auth)
  - [x] Quick actions (claim new, manage existing)

## Phase 3: Project Funding Tab ✓

- [x] Create funding tab on project page
  - [x] Pool balance display (PoolStats component)
  - [x] Recent transactions list (TransactionsList component)
  - [x] Sponsor button for visitors (SponsorModal component)
- [x] Implement basic sponsorship flow (one-time)
  - [x] Amount selection (preset + custom amounts)
  - [x] Stripe checkout integration (stub with alert)

---

**Dependencies:**
- GitHub OAuth must be configured for full claiming flow
- Stripe must be configured for sponsorship payments

**Next Steps After Completion:**
- Implement recurring sponsorships
- Add downstream allocation configuration
- Build bounty system

---

*Created: 2026-01-13*
