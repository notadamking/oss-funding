# PR Review Bounties

Bounties allow project maintainers to incentivize code review and acknowledgment of pull requests.

## Important Notes

- **PR bounties only**: Bounties can only be created for pull requests, not issues
- **Maintainer-only**: Only project maintainers can create and manage bounties
- **Review focused**: Bounties incentivize review/acknowledgment, not merging
- **Not public**: Bounties are not publicly listed; external contributors cannot claim them

## Why PR-Only Bounties?

Issue bounties were removed to preserve maintainer incentive alignment. When anyone can claim an issue bounty, it can:
- Create perverse incentives for quick, low-quality fixes
- Distract from thoughtful, maintainable solutions
- Shift focus from project health to bounty hunting

PR bounties are different—they reward the review process, which benefits code quality.

## Creating a Bounty

### Prerequisites
- You must be a maintainer of the project
- The PR must be open

### Steps

1. Navigate to your project page
2. Click the "Bounties" tab
3. Click "Create Bounty"
4. Select an open PR from the dropdown (fetched from GitHub)
5. Enter the bounty amount
6. Optionally add description and expiry date
7. Click "Create"

### Bounty Details

- **Target PR**: The pull request being incentivized
- **Amount**: Reward amount in cents
- **Description**: Optional context about what you're looking for
- **Expires At**: Optional deadline for claiming

## Bounty Lifecycle

```
Open → Claimed → Paid
       ↘ Cancelled
```

### Open
- Bounty is active and available
- Displayed in the Bounties tab
- Awaiting claim

### Claimed
- A maintainer has marked the PR as reviewed/acknowledged
- Bounty is locked to the claimer
- Awaiting payout

### Paid
- Funds have been transferred to the claimer
- Transaction recorded in audit log
- Bounty is complete

### Cancelled
- Bounty was cancelled by the creator
- Funds are refunded
- Refund transaction created

## Managing Bounties

### Viewing Bounties
The Bounties tab shows:
- **Open bounties**: Active bounties awaiting claims
- **Completed bounties**: Paid and cancelled bounties
- **Bounty stats**: Summary of open amount and paid amount

### Claiming a Bounty
As a maintainer:
1. Review the PR
2. Click "Claim" on the bounty
3. Bounty status changes to claimed

### Paying Out
After claiming:
1. Click "Payout" on the claimed bounty
2. Funds transfer to the claimant
3. Transaction recorded

### Cancelling
To cancel an open bounty:
1. Click "Cancel" on the bounty
2. Confirm cancellation
3. Funds are refunded

## Transactions

All bounty actions create transactions:

| Action | Transaction Type | Description |
|--------|------------------|-------------|
| Create | `bounty_funded` | Funds allocated to bounty |
| Payout | `bounty_paid` | Funds transferred to claimer |
| Cancel | `refund` | Funds returned to pool |

## Best Practices

### For Maintainers

1. **Be clear about expectations** - What does a successful review look like?
2. **Set reasonable amounts** - Balance incentive with project budget
3. **Use expiry dates** - Prevent bounties from lingering indefinitely
4. **Review before claiming** - Actually review the PR, don't just claim

### Bounty Amounts

Consider these factors:
- PR complexity
- Review time required
- Your project's funding level
- Community expectations

## Notifications

The notification system alerts:
- **On creation**: Project maintainers are notified
- **On claim**: Bounty creator is notified
- **On payout**: Both parties are notified

## Limitations

- Cannot create duplicate bounties on the same PR
- Cannot claim your own bounty (typically)
- Cannot modify bounty amount after creation
- Cannot transfer claims between users

## API Reference

```typescript
// Create a bounty
api.bounties.create({
  projectId,
  createdBy: userId,
  targetType: "pull_request",
  targetNumber: 123,
  targetTitle: "Add dark mode support",
  targetUrl: "https://github.com/owner/repo/pull/123",
  amountCents: 5000,
  description: "Looking for thorough review of accessibility",
  expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
})

// List bounties for project
api.bounties.getByProject({
  projectId,
  status: "open" // optional filter
})

// Claim a bounty
api.bounties.claim({
  bountyId,
  claimedBy: userId
})

// Pay out a bounty
api.bounties.payout({ bountyId })

// Cancel a bounty
api.bounties.cancel({ bountyId })
```

## FAQ

### Can anyone create bounties?
No, only project maintainers can create bounties.

### Can external contributors claim bounties?
No, bounties are maintainer-only features for incentivizing internal review.

### What happens to expired bounties?
Currently, they remain in the system. Consider cancelling them to free up funds.

### Can I edit a bounty?
No, bounties are immutable once created. Cancel and recreate if needed.
