# Utility Libraries and Hooks

## Library Organization

```
lib/
├── utils.ts          # CSS class merging (cn function)
├── dev-mode.ts       # Development mode configuration
├── effect/           # Effect TS error handling
│   ├── errors.ts     # Typed error classes
│   └── runtime.ts    # Effect execution helpers
├── repo/             # Repository utilities
│   ├── parse-url.ts  # URL parsing for GitHub/GitLab
│   └── fetch-metadata.ts  # API fetching
├── npm/              # NPM registry integration
│   └── registry.ts   # Package lookup and verification
├── stripe/           # Payment integration (stubs)
│   └── subscriptions.ts
└── metrics/          # Project health calculations
    └── project-metrics.ts

hooks/
├── use-auth.ts       # Authentication state
└── use-dev-mode.ts   # Dev mode configuration
```

## Core Utilities

### utils.ts
- `cn(...inputs)` - Merge CSS classes with Tailwind conflict resolution

### dev-mode.ts
- `isDevModeEnabled()` - Check DEV_MODE env var
- `getDelayedPayoutPeriodMs()` - 1 min (dev) vs 7 days (prod)
- `getDevModeConfig()` - Aggregated configuration

## Effect TS Integration

### Error Classes (TaggedError pattern)
- `AppError` - Base error
- `AuthenticationError` - Auth failures
- `AuthorizationError` - Permission denied
- `ValidationError` - Input validation
- `NotFoundError` - Resource not found
- `ExternalServiceError` - API failures
- `DatabaseError` - DB operation failures

### Runtime Helpers
- `runEffect(effect)` - Run and throw on error
- `runEffectEither(effect)` - Run and return Either

## Repository Utilities

### parse-url.ts
Supports multiple URL formats:
- `https://github.com/owner/repo`
- `git@github.com:owner/repo.git`
- `owner/repo` (shorthand, assumes GitHub)
- GitLab equivalents

### fetch-metadata.ts
- `fetchGitHubMetadata(owner, name)` - GitHub API v3
- `fetchGitLabMetadata(owner, name)` - GitLab API v4
- Returns standardized `RepoMetadata` object

## NPM Registry

### registry.ts
- `fetchNpmPackageMetadata(name)` - Get package info
- `parseRepositoryUrl(repo)` - Extract owner/repo from various formats
- `verifyPackageRepository(name, owner, repo)` - Verify package belongs to project
- `discoverPackagesForRepo(owner, repo)` - Search for packages

## Stripe Integration (Stubs)

### subscriptions.ts
All functions return mock data with simulated delays:
- `createSubscription(params)`
- `cancelSubscription(params)`
- `pauseSubscription(params)`
- `resumeSubscription(id)`
- `getSubscriptionDetails(id)`
- `updateSubscriptionAmount(id, amount)`

## Metrics Calculation

### project-metrics.ts
- `calculateRunway(pool, spend)` - Months of funding remaining
- `calculateBusFactor(count, active)` - Team resilience score
- `calculateOSSRiskScore(data)` - Weighted composite risk (funding + maintainers + activity)
- `calculateActivityScore(data)` - Normalized activity score
- `calculateProjectMetrics(data)` - Full metrics calculation

## Custom Hooks

### use-auth.ts
```typescript
const { isLoading, isAuthenticated, user, signInWithGitHub, signOut } = useAuth()
```
Uses Convex Auth with GitHub OAuth.

### use-dev-mode.ts
```typescript
const { enabled, payoutDelayMs, warning, isLoading } = useDevMode()
```
Fetches dev mode config from `/api/dev-mode`.

## Key Patterns

- Result objects `{ success, data, error }` instead of throwing
- Effect TS for composable error handling
- Graceful fallbacks on failure
- Type-safe interfaces for all APIs
