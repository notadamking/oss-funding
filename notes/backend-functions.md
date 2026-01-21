# Convex Backend Functions

## Function Organization

### projects.ts (24 functions)
Manages project claiming, ownership, and metadata.

**Key Operations:**
- `listClaimed` - Get all claimed projects
- `getByRepo` - Lookup by provider/owner/name
- `getMyProjects` - Auth user's projects
- `startClaim` / `completeClaim` - Two-step claiming
- `claimWithToken` / `claimWithOAuth` - One-step verification
- `updateOwnership` - Change ownership classification
- `enableDevMode` - Accelerate payout delays (dev only)

### funding.ts (6 functions)
Handles sponsorships and fund movements.

**Key Operations:**
- `getPoolByProject` - Current funding pool status
- `createOneTimeSponsorship` - One-time contribution with 3% fee
- `processPendingPayouts` - Move pending → available (scheduled)
- `createDependencyFunding` - Multi-dependency recurring sponsorships

### packages.ts (11 functions)
Manages NPM package linking and funding.

**Key Operations:**
- `getByName` - Lookup package
- `listByProject` - Packages linked to project
- `upsert` - Create/update package record
- `linkToProject` - Verify and link package, transfer accumulated funds
- `fundPackage` - Direct package funding

### bounties.ts (7 functions)
Task-based incentive system.

**Key Operations:**
- `listOpen` - All open bounties
- `getByProject` - Project's bounties
- `create` - Create PR bounty
- `claim` / `payout` / `cancel` - Status transitions

### tiers.ts (8 functions)
Sponsorship tier configuration.

**Key Operations:**
- `listByProject` - All tiers for project
- `initializeDefaults` - Create 5 default tiers on claim
- `create` / `update` / `remove` - CRUD operations
- `getTierForAmount` - Find qualifying tier for amount

### governanceVotes.ts (10 functions)
Community voting system.

**Key Operations:**
- `create` - New vote (advisory/priority/direction)
- `publish` - Draft → Active
- `castVote` - Vote with tokens (quadratic voting support)
- `closeVote` - Manual close with result calculation
- `autoCloseExpiredVotes` - Scheduled auto-close

### maintainerSync.ts (9 functions)
GitHub collaborator synchronization.

**Key Operations:**
- `syncFromGitHub` - Fetch and sync collaborators
- `processSyncResults` - Add pending, flag removed
- `triggerManualSync` - Manual refresh
- `getSyncHistory` - Audit log

### users.ts (6 functions)
User management and notifications.

**Key Operations:**
- `currentUser` - Get authenticated user
- `getNotifications` - User's notifications
- `markNotificationRead` - Update read status
- `createNotification` - Insert notification

### scheduled.ts (7 functions)
Scheduled maintenance tasks.

**Key Operations:**
- `processPendingPayouts` - Hourly payout promotion
- `sendUnclaimedReminders` - 90-day reminders
- `processUnclaimedFunds` - 180/365 day handling
- `dailyMaintainerSync` - Sync all projects
- `autoCloseExpiredVotes` - Close expired votes

## Common Patterns

### Authorization
- Primary maintainer: Full control
- Maintainers: Limited management
- Sponsors: Voting and funding

### Two-Phase Funding
1. Funds enter `pendingBalance` (7-day hold)
2. After delay, move to `availableBalance`
3. Dev mode: 1-minute delay

### Audit Logging
- `transactions` - All fund movements
- `maintainerSyncLogs` - Team changes
- `ownershipAuditLogs` - Classification changes

### Notification System
- Inline creation in mutations
- Types: funds, bounties, governance, sync, packages
