# Database Schema Notes

## Overview

The Convex schema defines 20+ tables organized into logical domains:

## Core Tables

### Users & Authentication
| Table | Purpose | Key Fields |
|-------|---------|------------|
| `users` | Extended auth table | name, email, githubId, githubUsername, githubAccessToken |
| `githubCredentials` | OAuth tokens | userId, accessToken, scope |

### Projects Domain
| Table | Purpose | Key Fields |
|-------|---------|------------|
| `projects` | Core project records | provider, repoOwner, repoName, status, planType, ownerType |
| `projectMaintainers` | Team membership | projectId, userId, role (primary/maintainer/payout_admin) |
| `pendingMaintainers` | GitHub collaborators awaiting signup | projectId, githubUsername, permission |
| `maintainerSyncLogs` | Sync audit trail | projectId, syncType, added/removed counts |
| `ownershipAuditLogs` | Ownership changes | projectId, previousOwnerType, newOwnerType |
| `projectDependencies` | Upstream/downstream relationships | projectId, dependencyProjectId, dependencyName |

### Packages Domain
| Table | Purpose | Key Fields |
|-------|---------|------------|
| `packages` | NPM packages | name, registry, linkStatus, projectId, accumulatedFundsCents |
| `packageFunding` | Contribution tracking | packageId, sponsorId, amountCents, status |

### Funding Domain
| Table | Purpose | Key Fields |
|-------|---------|------------|
| `fundingPools` | Current balance per project | availableBalance, pendingBalance, totalReceived |
| `sponsorships` | Recurring/one-time commitments | sponsorId, projectId, type, amountCents, tierId |
| `transactions` | Immutable audit log | type, amountCents, projectId, userId |
| `pendingPayouts` | Delayed funds | projectId, amountCents, claimableAt, status |

### Features Domain
| Table | Purpose | Key Fields |
|-------|---------|------------|
| `bounties` | PR/issue rewards | projectId, targetType, amountCents, status |
| `sponsorshipTiers` | Funding levels | projectId, name, monthlyCostCents, attentionTokens |
| `governanceVotes` | Polls | projectId, type, status, options, results |
| `voteResponses` | Individual votes | governanceVoteId, voterId, tokensSpent, votingPower |
| `votes` | Attention token signals | projectId, targetType, weight |
| `notifications` | User alerts | userId, type, title, message, read |

## Status Lifecycles

### Project Status
```
unclaimed → pending_verification → claimed → (archived)
```

### Package Link Status
```
unlinked → pending_verification → verified
```

### Bounty Status
```
open → claimed → paid
       ↘ cancelled
```

### Governance Vote Status
```
draft → active → closed → archived
```

### Payout Status
```
pending → claimable → claimed
                    ↘ expired
```

## Key Indexes

Most tables indexed by:
- `by_project` - filter by project
- `by_user` / `by_sponsor` - personal data
- `by_status` - workflow filtering
- Composite indexes for common query patterns
