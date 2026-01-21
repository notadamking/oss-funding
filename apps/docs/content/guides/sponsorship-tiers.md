# Setting Up Sponsorship Tiers

Sponsorship tiers allow you to define funding levels with associated benefits for your sponsors.

## Default Tiers

When you claim a project, five default tiers are automatically created:

| Tier | Monthly Cost | Attention Tokens | Default Expectation |
|------|--------------|------------------|---------------------|
| Supporter | $5 | 5 | Community recognition |
| Bronze | $25 | 15 | README mention |
| Silver | $100 | 40 | Priority issue triage |
| Gold | $500 | 100 | Direct maintainer contact |
| Platinum | $2,000 | 300 | Roadmap input, dedicated support |

These are starting points—customize them to fit your project.

## Managing Tiers

### Accessing Tier Management

1. Navigate to your project page
2. Click the "Tiers" tab
3. As the owner, you'll see the management interface

### Creating a New Tier

1. Click "Add Tier"
2. Fill in the details:
   - **Name**: Display name (e.g., "Enterprise")
   - **Monthly Cost**: Dollar amount in cents
   - **Attention Tokens**: Monthly token allocation
   - **Expectations**: List of benefits/expectations
3. Click "Create"

### Editing a Tier

1. Click "Edit" on the tier card
2. Modify the fields as needed
3. Click "Save"

> Note: Editing a tier marks it as non-default. Existing sponsors on that tier are notified of changes.

### Removing a Tier

1. Click "Delete" on the tier card
2. Confirm the deletion

> Warning: You cannot delete a tier that has active sponsorships. Sponsors must cancel or move to another tier first.

### Reordering Tiers

Tiers are automatically sorted by monthly cost. To manually reorder:
1. Use the reorder interface
2. Drag tiers to the desired position
3. Changes save automatically

## Setting Expectations

Expectations are soft commitments—not contractual obligations. Good expectations:

### Examples
- Response time targets: "Issues triaged within 48 hours"
- Communication: "Monthly progress updates"
- Recognition: "Logo on README and website"
- Access: "Invite to private Discord channel"
- Input: "Quarterly roadmap review call"

### Best Practices

1. **Be realistic** - Only promise what you can deliver
2. **Be specific** - "Within 48 hours" vs "quick response"
3. **Scale appropriately** - Higher tiers get more
4. **Stay flexible** - These are expectations, not guarantees

## Custom Amounts

Sponsors can enter custom amounts:
- They're placed in the highest tier ≤ their contribution
- Example: $150/month → Silver tier ($100)
- They receive that tier's attention tokens

## Attention Token Strategy

Attention tokens let sponsors signal priorities. Consider:

| Tier Level | Token Count | Reasoning |
|------------|-------------|-----------|
| Entry | 5-15 | Basic signal ability |
| Mid | 30-50 | Meaningful influence |
| High | 75-150 | Strong voice |
| Enterprise | 200+ | Major stakeholder |

## Tier Visibility

Your tiers are visible to:
- **All visitors**: Can see tier names, costs, tokens, and expectations
- **Sponsors**: See selection interface with comparison
- **You**: Full management interface

## Notifications

The platform notifies sponsors when:
- A tier they're subscribed to is modified
- Their tier is being removed (before deletion)
- New tiers are added that might interest them

## Common Tier Structures

### Simple (3 tiers)
- Supporter ($10) - Recognition
- Backer ($50) - Priority support
- Champion ($200) - Direct access

### Detailed (5+ tiers)
- Individual tiers at lower amounts
- Business tiers at mid-range
- Enterprise tiers with custom pricing

### Usage-Based
- Scale tokens heavily with price
- Focus expectations on volume/priority

## API Reference

Tier management uses these Convex functions:

```typescript
// List tiers for a project
api.tiers.listByProject({ projectId })

// Create a new tier
api.tiers.create({
  projectId,
  name: "Enterprise",
  monthlyCostCents: 500000,
  attentionTokens: 500,
  expectations: ["Dedicated support", "SLA guarantee"]
})

// Update a tier
api.tiers.update({
  tierId,
  name: "Updated Name",
  expectations: ["New expectations"]
})

// Delete a tier
api.tiers.remove({ tierId })
```
