# Dependency Funding

Dependency funding allows sponsors to automatically fund the packages their projects depend on.

## Overview

Modern software relies on hundreds of dependencies. Dependency funding helps you:
- Support the maintainers of packages you use
- Reduce supply chain risk by ensuring dependencies are maintained
- Automatically distribute funds based on your project's actual dependencies

## Scanning Dependencies

### How to Scan

1. Navigate to `/sponsor/dependencies`
2. Enter your repository URL (e.g., `owner/repo` or `https://github.com/owner/repo`)
3. Optionally check "Include devDependencies"
4. Click "Scan Dependencies"

### What Gets Scanned

The scanner analyzes your `package.json` to extract:
- **Production dependencies**: Required for your application to run
- **Dev dependencies**: Optional, used for development/testing
- **Nested dependencies**: Transitive deps are not currently scanned

### Scan Results

For each dependency, you'll see:
- **Package name and version**
- **Description**: From NPM registry
- **Repository link**: GitHub URL if available
- **Funding status**:
  - 🟢 **On Platform**: Claimed project exists
  - 🟡 **Unclaimed**: Package known but project not claimed
  - ⚪ **Unknown**: Not in our system

## Funding Status Types

### On Platform (Claimed)
- Project is claimed by maintainers
- Funds go directly to their pool
- You can see pool balance and sponsor count

### Unclaimed
- Package is in our system but not claimed
- Funds are held in escrow
- Maintainers can claim later to receive funds
- After 365 days, unclaimed funds are refunded

### Unknown
- Package not in our system
- Repository may not be linked in package.json
- Consider reaching out to maintainers

## Setting Up Recurring Funding

### Budget Configuration

1. Select dependencies to fund (checkboxes)
2. Enter monthly budget (e.g., $100)
3. Platform calculates allocation per package
4. Review the allocation preview

### Allocation Algorithm

Funds are distributed based on:
- Equal weighting by default
- Underfunding metrics (less funded = higher priority)
- Number of maintainers
- Historical contribution patterns

### Creating Allocations

Click "Start Funding" to:
- Create monthly recurring sponsorships
- Set up automatic payments
- Begin funding on the next billing cycle

## Managing Allocations

### Viewing Current Allocations

Your sponsor dashboard shows:
- Active dependency sponsorships
- Monthly amounts per package
- Next payment dates

### Modifying Allocations

To change your dependency funding:
1. Return to `/sponsor/dependencies`
2. Re-scan your repository
3. Adjust selections and budget
4. Existing sponsorships are updated

### Cancelling Allocations

Individual sponsorships can be cancelled from your dashboard. Bulk cancellation is available in sponsor settings.

## Downstream Allocation (For Maintainers)

Project owners can allocate a percentage of incoming funds to their own dependencies:

1. Navigate to your project page
2. Click the "Dependencies" tab
3. Configure "Downstream Settings"
4. Set allocation percentage (0-50%)

This creates a funding cascade:
- Sponsor funds your project
- Percentage flows to your dependencies
- Those projects can further allocate downstream

## Platform Fee

A 3% platform coordination fee applies:
- Deducted from each sponsorship
- Displayed clearly before confirmation
- Supports platform operations

## Dependency Tree Visualization

The Dependencies tab shows a tree view:

```
Your Project
├── react (18.2.0) 🟢 On Platform
│   └── loose-envify 🟡 Unclaimed
├── next (14.0.0) 🟢 On Platform
└── lodash (4.17.21) ⚪ Unknown
```

Features:
- Expand/collapse nested dependencies
- Status badges for each package
- Links to project pages (if on platform)
- Links to GitHub (if available)

## Best Practices

### For Sponsors

1. **Scan regularly**: Dependencies change; rescan periodically
2. **Include dev deps**: Build tools need love too
3. **Set sustainable budgets**: Monthly commitments you can maintain
4. **Review allocation**: Make sure funds go where intended

### For Maintainers

1. **Claim your packages**: Link NPM packages to receive funding
2. **Set downstream allocation**: Support your dependencies
3. **Keep package.json updated**: Ensure repository field is set

## API Reference

```typescript
// Scan dependencies (API route)
POST /api/dependencies/scan
{
  "repoUrl": "owner/repo",
  "includeDevDependencies": true
}

// Lookup if dependencies are on platform
api.packages.lookupDependencyProjects({
  dependencies: [
    { name: "react", version: "18.2.0" },
    { name: "next", version: "14.0.0" }
  ]
})

// Create dependency funding
api.funding.createDependencyFunding({
  allocations: [
    { projectId: "...", amountCents: 2500 },
    { projectId: "...", amountCents: 2500 }
  ],
  totalBudgetCents: 5000,
  currency: "usd"
})
```

## FAQ

### How often are dependencies scanned?
Each scan is manual. We don't automatically track your repo's dependencies.

### Can I fund packages not on the platform?
Funds for unclaimed packages are held in escrow until claimed.

### What if a dependency is removed?
Existing sponsorships continue. Cancel them manually if needed.

### How are allocations calculated?
Currently equal distribution. Future versions may include underfunding weighting.
