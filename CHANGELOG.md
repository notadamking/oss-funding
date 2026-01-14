# CHANGELOG.md

All notable changes to the Open Source Sustainability Platform are documented here.

---

## [Unreleased]

### Added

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
