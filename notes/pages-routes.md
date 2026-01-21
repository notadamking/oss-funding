# Pages and API Routes

## Page Routes

### Public Pages
| Route | Purpose |
|-------|---------|
| `/` | Marketing landing page |
| `/projects` | Browse all claimed projects |
| `/packages` | Browse NPM packages |
| `/sponsor` | Sponsorship marketing page |

### Project Routes
| Route | Purpose |
|-------|---------|
| `/projects/[owner]/[repo]` | Project detail with 8 tabs |
| `/projects/my` | User's claimed projects dashboard |
| `/projects/claim` | Step 1: Search repository |
| `/projects/claim/verify` | Step 2: Choose verification method |
| `/projects/claim/confirm` | Step 3: Execute verification |
| `/projects/claim/setup` | Step 4: Ownership classification |

### Package Routes
| Route | Purpose |
|-------|---------|
| `/packages/[name]` | Package detail and funding status |

### Sponsor Routes
| Route | Purpose |
|-------|---------|
| `/sponsor/dashboard` | Sponsor's contributions overview |
| `/sponsor/dependencies` | Scan and fund dependencies |
| `/sponsor/settings` | Sponsorship preferences |

### Admin Routes (Protected)
| Route | Purpose |
|-------|---------|
| `/admin` | Platform overview dashboard |
| `/admin/projects` | Project management |
| `/admin/users` | User management |
| `/admin/transactions` | Transaction history |
| `/admin/analytics` | Platform metrics |
| `/admin/settings` | Platform configuration |

### Other Routes
| Route | Purpose |
|-------|---------|
| `/notifications` | User notification center |

## API Routes

### Repository
| Route | Method | Purpose |
|-------|--------|---------|
| `/api/repo` | GET | Parse URL and fetch repo metadata |
| `/api/verify-file` | GET | Check verification file exists |

### GitHub OAuth
| Route | Method | Purpose |
|-------|--------|---------|
| `/api/github/verify-oauth` | GET | Initiate OAuth for admin verification |
| `/api/github/verify-callback` | GET | Handle OAuth callback |

### Packages
| Route | Method | Purpose |
|-------|--------|---------|
| `/api/packages/[name]` | GET | NPM package metadata |
| `/api/packages/discover` | POST | Discover packages for repo |
| `/api/packages/verify` | POST | Verify package ownership |

### Dependencies
| Route | Method | Purpose |
|-------|--------|---------|
| `/api/dependencies/scan` | POST | Scan repo for NPM dependencies |

### Other
| Route | Method | Purpose |
|-------|--------|---------|
| `/api/dev-mode` | GET/POST | Dev mode configuration |
| `/api/badge/[owner]/[repo]` | GET | Generate funding badge |
| `/api/webhooks/github` | POST | GitHub webhook handler |

## Project Detail Tabs

The `/projects/[owner]/[repo]` page has 8 tabs:

1. **Overview** - Status, plan, fees, tiers summary, votes summary
2. **Tiers** - Tier management (owner) or selection (sponsor)
3. **Funding** - Pool stats, transactions, sponsors
4. **Bounties** - PR bounties management
5. **Packages** - Linked package management
6. **Dependencies** - Downstream allocation settings
7. **Governance** - Voting and attention signals
8. **Maintainers** - Team and pending collaborators

## Key User Flows

### Project Claiming
1. Search repository → 2. Choose verification → 3. Execute verification → 4. Set ownership

### Dependency Funding
1. Enter repo URL → 2. Scan dependencies → 3. Select packages → 4. Set budget → 5. Fund
