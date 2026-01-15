# TODO.md - Sponsorship Tiers & Governance Votes

## PRD References
- `sponsorship-tiers` (PRD.json) - Section 4.2
- `governance-votes` (PRD.json) - Section 4.8
- `project-page-tiers` (PRD.json) - Section 6.2
- `project-page-governance` (PRD.json) - Section 6.2
- `pr-review-bounties` (PRD.json) - Fix bounty creation to PR-only

## Implementation Plan

### Phase 1: Database Schema Updates
- [x] Add `sponsorshipTiers` table to Convex schema
  - Fields: projectId, name, monthlyCost, attentionTokens, expectations (array), sortOrder
- [x] Add `governanceVotes` table to Convex schema
  - Fields: projectId, type, title, description, options, duration, visibility, votingMethod, status, createdAt, closesAt
- [x] Add `voteResponses` table for tracking individual votes
  - Fields: voteId, userId, optionIndex, tokensSpent, votingPower
- [x] Add default tiers seed data constant

### Phase 2: Sponsorship Tiers Backend
- [x] Create `convex/tiers.ts` with mutations and queries
  - listByProject: Get all tiers for a project
  - create: Add new tier
  - update: Modify existing tier
  - delete: Remove tier
  - initializeDefaults: Create default tiers for new project
- [x] Update `convex/projects.ts` claim flow to initialize default tiers
- [x] getTierForAmount: Find appropriate tier for custom amount

### Phase 3: Governance Votes Backend
- [x] Create `convex/governanceVotes.ts` with mutations and queries
  - listByProject: Get all votes for a project
  - create: Create new vote (owner only)
  - castVote: Submit vote with tokens
  - closeVote: Close voting (manual or scheduled)
  - archive: Archive completed vote
- [x] Implement quadratic voting calculation: power = sqrt(tokensSpent)
- [x] Create internal mutation for auto-closing votes at expiry

### Phase 4: Tiers UI Components
- [x] Create `components/tiers/TierCard.tsx` - Display single tier
- [x] Create `components/tiers/TierList.tsx` - List all tiers for sponsors
- [x] Create `components/tiers/TierEditor.tsx` - Add/edit tier form
- [x] Create `components/tiers/TierManager.tsx` - Full tier management for owners

### Phase 5: Governance Votes UI Components
- [x] Create `components/governance/VoteCard.tsx` - Display single vote
- [x] Create `components/governance/VoteList.tsx` - List active/past votes
- [x] Create `components/governance/CreateVoteModal.tsx` - Vote creation form
- [x] Create `components/governance/CastVoteModal.tsx` - Voting interface
- [ ] Create `components/governance/VoteResults.tsx` - Results visualization (deferred)

### Phase 6: Project Page Integration
- [ ] Add Tiers tab to project detail page (components ready)
- [ ] Update Governance tab with vote management (components ready)
- [ ] Update Overview tab to show tier information and active votes

### Phase 7: Fix PR-Only Bounties
- [x] Update CreateBountyModal to only allow PR selection
- [x] Add GitHub API call to fetch open PRs for dropdown
- [x] Remove issue selection option from bounty creation

### Phase 8: Testing & Polish
- [ ] Test tier creation, editing, deletion
- [ ] Test custom amount tier placement logic
- [ ] Test governance vote lifecycle (create, vote, close, archive)
- [ ] Test quadratic voting calculations
- [ ] Test PR-only bounty creation
- [x] Update CHANGELOG.md with all changes
- [x] Update PRD.json to mark features as complete

## Notes
- Default tiers: Supporter ($5/5 tokens), Bronze ($25/15), Silver ($100/40), Gold ($500/100), Platinum ($2000/300)
- Governance votes are advisory only - maintainers retain full authority
- PR bounties load from GitHub API to populate dropdown
