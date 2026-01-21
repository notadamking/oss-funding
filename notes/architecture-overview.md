# OSS Funding Platform - Architecture Overview

## Project Purpose

The OSS Funding Platform is designed to sustainably fund, coordinate, and manage open source software projects. It combines sponsorship management, automated dependency funding, soft governance, and PR bounties to enable both individual and corporate sponsors to fund OSS intelligently while preserving maintainer control.

## Core Principles

1. **Trust-first**: Maintainers retain authority; platform coordinates, never dictates
2. **Transparency**: All allocations, buffers, and funding are auditable and visible
3. **Automation optionality**: Free/manual plan for simplicity; paid/automated plan for advanced features
4. **Separation of powers**: Ownership, governance, and payout roles are distinct
5. **Soft expectations**: Set forward by maintainers, not contractual obligations

## Tech Stack

- **Backend**: TypeScript (Bun) / Convex
- **Database**: Convex (real-time reactive)
- **Frontend**: React with Next.js App Router, Tailwind CSS v4, ShadCN components
- **Payments**: Stripe (stub implementation)
- **Repository Integration**: GitHub / GitLab for claims, repo linking, issue/PR sync
- **Package Registry**: NPM for package metadata and manifest verification
- **Error Handling**: Effect TS for typed errors

## Monorepo Structure

```
oss-funding/
├── apps/
│   └── web/                 # Main Next.js application
│       ├── app/            # Next.js App Router pages
│       ├── components/     # React components
│       ├── convex/         # Convex backend functions
│       ├── hooks/          # Custom React hooks
│       └── lib/            # Utility libraries
├── packages/
│   ├── ui/                 # Shared UI components
│   ├── eslint-config/      # Shared ESLint configuration
│   └── typescript-config/  # Shared TypeScript configuration
└── notes/                  # Documentation notes
```

## Key Concepts

### Project
A repository (GitHub, GitLab) that can be claimed and verified by maintainers. Projects are the primary economic unit for funding and governance.

### Package
A published artifact (e.g., NPM package) that can be linked to a project via manifest verification. Packages can accumulate funding independently but funds are attributed to the linked project upon verification.

### Ownership Classification
- **Individual**: A single person maintaining the project
- **Community**: A group of maintainers without formal organizational structure
- **Company**: A legal entity (corporation, LLC, etc.)

### Sponsorship Tiers
Configurable funding levels with associated benefits (attention tokens, soft expectations).

### Attention Tokens
Monthly-allocated tokens sponsors use to signal priorities on issues, PRs, packages, or governance votes.

## Data Flow Summary

1. **Project Claiming**: OAuth verification or token file → 7-day payout delay → funds become available
2. **Funding**: Sponsorship → pending balance → (delay) → available balance → payout
3. **Package Linking**: Package discovered → verified via manifest → funds transfer to project pool
4. **Governance**: Vote created → sponsors vote with tokens → results calculated → advisory only
