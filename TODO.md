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

## Phase 2: Project Pages

- [ ] Create project listing page (`/projects`)
  - [ ] Grid/list view of claimed projects
  - [ ] Search and filter functionality
  - [ ] Pagination
- [ ] Create project detail page (`/projects/[owner]/[repo]`)
  - [ ] Project overview section
  - [ ] Funding summary (pool balance, sponsors)
  - [ ] Maintainer list
  - [ ] Status indicators (claimed, plan type)
- [ ] Create "My Projects" page (`/projects/my`)
  - [ ] List user's maintained projects
  - [ ] Quick actions (claim new, manage existing)

## Phase 3: Project Funding Tab

- [ ] Create funding tab on project page
  - [ ] Pool balance display
  - [ ] Recent transactions list
  - [ ] Sponsor button for visitors
- [ ] Implement basic sponsorship flow (one-time)
  - [ ] Amount selection
  - [ ] Stripe checkout integration (stub)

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
