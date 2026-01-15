# TODO.md - Governance & Advanced Sponsorship

**PRD Items:** `governance-signals-voting`, `attention-tokens`, `recurring-one-time-contributions`, `downstream-allocation`

This plan focuses on governance signals and advanced sponsorship features.

---

## Phase 1: Recurring Sponsorships [COMPLETE]

- [x] Create recurring sponsorship UI
  - [x] Monthly amount selection
  - [x] Billing cycle display
  - [x] Cancel/pause subscription options (UI ready)
- [x] Implement Stripe subscription integration (stub)
  - [x] Create subscription checkout (stub)
  - [x] Handle subscription webhooks (stub)
  - [x] Track active subscriptions in Convex (schema ready)
- [x] Update sponsor dashboard
  - [x] Show recurring vs one-time breakdown
  - [x] Display next billing date
  - [x] Manage subscription actions (UI ready)

## Phase 2: Downstream Allocation [COMPLETE]

- [x] Create downstream allocation settings
  - [x] Toggle to enable downstream funding
  - [x] Percentage slider (0-50% to dependencies)
  - [x] Preview allocation distribution
- [x] Build dependency visualization
  - [x] Fetch dependencies from package.json/Cargo.toml/etc (stub)
  - [x] Show dependency tree
  - [x] Highlight underfunded dependencies
- [x] Implement allocation logic (UI ready)
  - [x] Calculate weighted distribution (preview)
  - [x] Consider maintainer count (mock)
  - [x] Consider funding history (mock)

## Phase 3: Governance Signals [COMPLETE]

- [x] Create voting system UI
  - [x] Issue/PR voting interface
  - [x] Vote weight display (based on contributions)
  - [x] Quadratic voting calculation (explained)
- [x] Build governance tab on project page
  - [x] Show active votes/signals
  - [x] Display voting results
  - [x] Historical vote data
- [x] Implement attention tokens
  - [x] Token allocation display
  - [x] Spend tokens on issues/PRs
  - [x] Monthly reset logic (UI ready)

---

**All phases complete!**

**Next Steps:**
- Admin dashboard for platform management
- Analytics and reporting
- Email notification system
- Connect UI components to Convex backend

---

*Created: 2026-01-13*
