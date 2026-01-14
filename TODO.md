# TODO.md - Sponsor Dashboard & Bounty System

**PRD Items:** `bounties`, `sponsorship-funding-targets`, `sponsor-notifications`, `sponsor-repo-linking`

This plan focuses on building the sponsor experience and bounty system.

---

## Phase 1: Sponsor Dashboard ✓

- [x] Create sponsor dashboard page (`/sponsor/dashboard`)
  - [x] Summary stats (total contributed, active sponsorships, projects supported)
  - [x] List of active sponsorships with project info
  - [x] Contribution history timeline
- [x] Implement sponsor profile settings (`/sponsor/settings`)
  - [x] Platform fee opt-in toggle
  - [x] Notification preferences
  - [x] Payment methods (Stripe stub)
- [ ] Add sponsor badge to user profile (deferred - requires auth)
  - [ ] Display total contributions
  - [ ] Show supported projects count

## Phase 2: Bounty System (Partial)

- [x] Create bounty data model extensions
  - [x] Add bounty status workflow (open, claimed, completed, cancelled)
  - [x] Link bounties to GitHub issues/PRs
- [ ] Build bounty creation UI
  - [ ] Create bounty from project page
  - [ ] Select issue/PR from repo
  - [ ] Set bounty amount and expiry
- [x] Build bounty listing page (`/bounties`)
  - [x] Filter by search query
  - [x] Sort by newest, highest value, expiring soon
- [ ] Create bounty detail view
  - [ ] Show issue/PR info from GitHub
  - [ ] Display bounty amount and status
  - [ ] Claim workflow for contributors

## Phase 3: Bounty Integration

- [ ] Add bounties tab to project page
  - [ ] List active bounties for project
  - [ ] Show completed bounties history
  - [ ] Quick create bounty action
- [ ] Implement bounty claim flow
  - [ ] Link claim to merged PR
  - [ ] Verify PR author matches claimant
  - [ ] Process payout on claim approval
- [ ] Add bounty notifications
  - [ ] Notify maintainers of new bounties
  - [ ] Notify sponsors of bounty completion
  - [ ] Notify contributors of claim status

---

**Dependencies:**
- GitHub OAuth for issue/PR linking
- Stripe for bounty payouts
- Authentication must be working for user context

**Next Steps After Completion:**
- Implement recurring sponsorships
- Add downstream allocation configuration
- Build governance/voting system

---

*Created: 2026-01-13*
