# OSS Funding Platform Documentation

Welcome to the OSS Funding Platform documentation. This platform enables sustainable funding, coordination, and management of open source software projects.

## What is OSS Funding?

OSS Funding is a platform that connects sponsors with open source maintainers through:

- **Project Claiming** - Verify ownership and claim your repository
- **Sponsorship Tiers** - Configurable funding levels with soft expectations
- **Dependency Funding** - Automatically fund your project's dependencies
- **Governance Voting** - Let sponsors signal priorities with attention tokens
- **PR Bounties** - Incentivize code review with financial rewards

## Core Principles

1. **Trust-first**: Maintainers retain authority; the platform coordinates, never dictates
2. **Transparency**: All allocations, buffers, and funding are auditable and visible
3. **Automation optionality**: Free/manual plan for simplicity; paid/automated plan for advanced features
4. **Separation of powers**: Ownership, governance, and payout roles are distinct
5. **Soft expectations**: Set forward by maintainers, not contractual obligations

## Quick Links

### For Maintainers
- [Claiming Your Project](/getting-started/claiming-projects)
- [Setting Up Sponsorship Tiers](/guides/sponsorship-tiers)
- [Managing Bounties](/guides/bounties)
- [Governance Voting](/guides/governance)

### For Sponsors
- [Getting Started as a Sponsor](/getting-started/sponsors)
- [Funding Dependencies](/guides/dependency-funding)
- [Using Attention Tokens](/concepts/attention-tokens)

### Technical Reference
- [Database Schema](/api/schema)
- [Backend Functions](/api/functions)
- [API Routes](/api/routes)

## Platform Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    OSS Funding Platform                      │
├─────────────────────────────────────────────────────────────┤
│  Maintainers          Sponsors           Community           │
│  ├─ Claim projects    ├─ Fund projects   ├─ Vote on issues  │
│  ├─ Set tiers         ├─ Fund deps       ├─ Signal priority │
│  ├─ Create bounties   ├─ Get tokens      └─ Provide input   │
│  └─ Manage payouts    └─ Cast votes                         │
├─────────────────────────────────────────────────────────────┤
│                      Funding Flow                            │
│  Sponsor → Sponsorship → Pending (7 days) → Available → Pay │
├─────────────────────────────────────────────────────────────┤
│                      Tech Stack                              │
│  Next.js + Convex + Tailwind + ShadCN + Stripe              │
└─────────────────────────────────────────────────────────────┘
```

## Getting Help

- Check the [Guides](/guides) for step-by-step instructions
- Review [Concepts](/concepts) for understanding platform fundamentals
- Browse the [API Reference](/api) for technical details
