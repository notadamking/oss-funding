# Frontend Components

## Component Directory Structure

```
components/
├── auth/           # Authentication UI
├── layout/         # App structure (Header, Footer)
├── providers/      # Context providers (Convex, Theme)
├── ui/             # ShadCN primitives (Button, Dialog, etc.)
├── tiers/          # Sponsorship tier management
├── governance/     # Voting and attention tokens
├── funding/        # Sponsorship and pool stats
├── allocation/     # Dependency funding distribution
├── packages/       # Package linking
├── bounties/       # PR bounties
├── ownership/      # Ownership classification
├── notifications/  # User notifications
└── theme-toggle.tsx
```

## Key Component Groups

### Tier Management
- `TierCard` - Individual tier display
- `TierList` - Grid of tiers with sorting
- `TierEditor` - Modal form for CRUD
- `TierManager` - Full management interface

### Governance/Voting
- `VoteCard` - Vote display with results
- `VoteList` - Tab-based organization (active/closed/draft)
- `CreateVoteModal` - New vote form
- `CastVoteModal` - Voting interface with quadratic support
- `ManageVoteModal` - Owner controls
- `AttentionTokens` - Token budget display

### Funding
- `SponsorModal` - Amount and type selection with fee breakdown
- `TransactionsList` - Transaction history
- `PoolStats` - Balance dashboard (available/pending/received)

### Packages
- `PackageCard` - Package with link status
- `PackageList` - Grid by status
- `ProjectPackages` - Discovery and linking interface

### Bounties
- `BountyList` - Display with status/amount
- `CreateBountyModal` - PR selection from GitHub

### Allocation
- `DependencyTree` - Recursive expandable tree
- `DownstreamSettings` - Allocation percentage config

## Common Patterns

### State Management
- Convex queries via `useQuery`
- Mutations via `useMutation`
- Local state for forms and modals

### Loading States
```tsx
if (items === undefined) return <Skeleton />
if (items.length === 0) return <EmptyState />
```

### Modal Pattern
- Controlled/uncontrolled modes
- DialogContent with form
- Submit handler with mutation
- Success feedback

### Styling
- Tailwind utility classes
- `cn()` for conditional classes
- Monospace font for terminal aesthetic
- Responsive grid layouts

## UI Components (ShadCN)
Basic: Button, Input, Label, Card, Badge, Alert, Separator
Complex: Dialog, Tabs, Select, RadioGroup, Popover, Tooltip
Data Display: Progress, Slider, Table, ScrollArea, Skeleton
