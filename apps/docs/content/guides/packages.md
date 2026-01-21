# Package Management

Packages are published artifacts (e.g., NPM packages) that can be linked to projects for unified funding.

## Key Concepts

### Package vs Project
- **Project**: A repository (GitHub, GitLab) claimed by maintainers
- **Package**: A published artifact (NPM) that may be linked to a project

### Link Status
- **Unlinked**: Package exists but not connected to a project
- **Pending Verification**: Link requested, awaiting verification
- **Verified**: Package confirmed to belong to a project

## Why Link Packages?

Linking packages to your project:
- **Unified funding**: Package sponsorships flow to your project pool
- **Discovery**: Sponsors can find and fund your packages
- **Attribution**: Clear ownership shown on package pages
- **Metrics**: Package data included in project health scores

## Linking Packages

### For Project Owners

1. Navigate to your project page
2. Click the "Packages" tab
3. View already linked packages and recommendations
4. Click "Link" on recommended packages
5. Verification happens via manifest metadata

### Automatic Discovery

When you visit the Packages tab, the platform:
1. Fetches your repository's package.json
2. Searches NPM for packages with matching repository URLs
3. Shows them as "Recommended for Linking"

### Manifest Verification

Packages are verified by checking their `package.json`:

```json
{
  "name": "@your-org/package-name",
  "repository": {
    "type": "git",
    "url": "https://github.com/owner/repo",
    "directory": "packages/specific-package"
  }
}
```

The `repository` field must match your claimed project's URL.

## Monorepo Support

Projects with multiple packages (monorepos) are fully supported:

- All linked packages contribute to a single project pool
- The `directory` field in package.json identifies the subdirectory
- Maintainers decide internal fund allocation

### Example Monorepo Structure

```
your-repo/
├── package.json (root)
├── packages/
│   ├── core/
│   │   └── package.json (→ @your-org/core)
│   ├── cli/
│   │   └── package.json (→ @your-org/cli)
│   └── utils/
│       └── package.json (→ @your-org/utils)
```

All three packages can be linked to the same project.

## Package Funding

### For Linked Packages
Funds go directly to the project's funding pool:
- Immediate transfer
- Recorded as regular sponsorship
- Subject to 7-day payout delay

### For Unlinked Packages
Funds accumulate in the package:
- Stored as `accumulatedFundsCents`
- Transferred when package is linked
- Follows unclaimed fund timeline (90/180/365 days)

## Package Pages

Each package has a page at `/packages/[name]` showing:

### Overview
- Package name, version, registry
- Link status (with icon)
- Repository link
- Description from NPM

### Funding Status
- **Verified**: Shows "Funds go directly to project pool"
- **Unlinked**: Shows accumulated funds and call-to-action

### Package Details
- Registry (NPM)
- Version
- License
- Homepage

### Fund Timeline (Unlinked only)
- 90 days: Reminder sent to potential claimants
- 180 days: Eligible for redirect to parent project (if fork)
- 365 days: Refunded to sponsors or donated to OSS fund

## Browsing Packages

The Packages list page at `/packages` shows:

- **Search**: Find packages by name
- **Featured**: Packages with accumulated funds awaiting claims
- **Tabs**: Filter by Linked or Unlinked status

## For Sponsors

### Funding Packages
You can fund packages directly:
1. Find the package on `/packages` or `/packages/[name]`
2. Click "Fund This Package"
3. Enter amount and complete payment

### Attention Tokens
Sponsors can assign attention tokens to packages:
- Signal which packages are priorities
- Helps maintainers understand sponsor needs

## API Reference

```typescript
// Get package by name
api.packages.getByName({
  name: "@your-org/package",
  registry: "npm"
})

// List packages by link status
api.packages.listByStatus({
  status: "verified",
  limit: 20
})

// List packages linked to a project
api.packages.listByProject({ projectId })

// Link a package to a project (owner only)
api.packages.linkToProject({
  packageId,
  projectId
})

// Fund a package
api.packages.fundPackage({
  packageId,
  amountCents: 5000,
  currency: "usd"
})

// Search packages
api.packages.search({
  query: "react",
  limit: 10
})
```

## Best Practices

### For Maintainers

1. **Set repository field**: Ensure package.json has correct repository URL
2. **Claim and link**: Link packages as soon as you claim your project
3. **Check recommendations**: Platform may discover packages you missed

### For Sponsors

1. **Check link status**: Verified packages ensure funds reach maintainers
2. **Fund by project**: Consider funding projects directly if they have many packages
3. **Report misattribution**: Contact support if packages seem incorrectly linked

## FAQ

### What registries are supported?
Currently NPM only. PyPI, Cargo, RubyGems, and Go modules are planned.

### Can a package be linked to multiple projects?
No, each package links to exactly one project.

### What if the repository field is wrong?
Contact the package maintainers to update their package.json.

### Do linked packages inherit project ownership?
Yes, packages inherit ownership classification from their linked project.
