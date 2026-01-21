# Understanding the Funding Flow

This document explains how money moves through the OSS Funding platform from sponsors to maintainers.

## Overview

```
Sponsor Payment → Platform Fee → Pending Balance → Available Balance → Payout
                     (3%)         (7-day hold)
```

## Step-by-Step Flow

### 1. Sponsor Makes Payment

When a sponsor contributes:
- Payment processed via Stripe
- Transaction recorded in audit log
- Notification sent to maintainers

### 2. Platform Fee Deducted

A 3% coordination fee is deducted:
- Calculated: `amountCents * 0.03`
- Recorded as `platform_fee` transaction
- Remainder goes to project

Example:
- Sponsor pays: $100.00
- Platform fee: $3.00
- To project: $97.00

### 3. Funds Enter Pending Balance

Funds don't become available immediately:
- Enter `pendingBalance` in funding pool
- Subject to **7-day delayed payout period**
- Creates `pendingPayouts` record with `claimableAt` timestamp

### 4. Payout Delay Period

The 7-day delay serves to:
- **Prevent fraud**: Verify legitimate claims
- **Allow disputes**: Time for ownership challenges
- **Enable propagation**: Downstream allocations can process

During this period:
- Funds visible in "Pending" section
- Cannot be withdrawn
- Countdown shown on project page

### 5. Funds Become Available

After 7 days (or 1 minute in dev mode):
- Scheduled job `processPendingPayouts` runs hourly
- Updates status: `pending` → `claimable`
- Moves funds: `pendingBalance` → `availableBalance`
- Notification sent: `payout_available`

### 6. Maintainer Claims Payout

Maintainers can then withdraw:
- Initiate payout from dashboard
- Funds transferred via payment provider
- Transaction recorded: `payout_completed`
- Status: `claimable` → `claimed`

## Funding Pool Structure

Each project has a `fundingPool` with:

| Field | Description |
|-------|-------------|
| `availableBalance` | Ready for withdrawal |
| `pendingBalance` | In 7-day hold |
| `bufferBalance` | Optional reserve (Paid plan) |
| `totalReceived` | Lifetime incoming |
| `totalPaidOut` | Lifetime outgoing |

## Transaction Types

All fund movements create transactions:

| Type | Description |
|------|-------------|
| `sponsorship_received` | New sponsorship arrived |
| `platform_fee` | Fee deducted |
| `payout_initiated` | Withdrawal requested |
| `payout_completed` | Withdrawal processed |
| `downstream_allocation` | Funds sent to dependency |
| `bounty_funded` | Bounty created |
| `bounty_paid` | Bounty claimed |
| `refund` | Funds returned |

## Plan Differences

### Free / Manual Plan
- Manual distribution of funds
- No predefined splits
- Optional small buffers
- Manual payout initiation

### Paid / Automated Plan
- Predefined splits among maintainers
- Automatic downstream allocation
- Max payout per period limits
- Buffer management
- Full audit trail

## Downstream Allocation

Projects can allocate to their dependencies:

1. Project owner sets `downstreamAllocationPercent` (0-50%)
2. When funds arrive, percentage is reserved
3. Reserved funds distributed to dependencies
4. Works for claimed and unclaimed dependencies

```
Incoming $100 (after fees: $97)
├── 20% downstream: $19.40
│   ├── dep-a: $9.70
│   └── dep-b: $9.70
└── 80% to project: $77.60
```

## Unclaimed Funds Timeline

For unclaimed projects or unlinked packages:

| Days | Action |
|------|--------|
| 90 | Reminder sent to potential claimants |
| 180 | May redirect to parent project (forks) |
| 365 | Refund to sponsors or donate to OSS fund |

## Development Mode

In dev mode (testing only):
- Payout delay reduced to 1 minute
- Enables rapid testing of funding flow
- Projects marked as dev mode
- Cannot receive real funds

## Security Measures

### Anti-Fraud
- 7-day delay prevents immediate cash-out
- Ownership verification required
- Audit log of all movements
- Notification on ownership changes

### Transparency
- All transactions recorded
- Public dashboards for projects
- Sponsor visibility into allocations
- Audit trail accessible

## API Reference

```typescript
// Create one-time sponsorship
api.funding.createOneTimeSponsorship({
  sponsorId,
  projectId,
  amountCents: 10000,
  currency: "usd"
})

// Get funding pool
api.funding.getPoolByProject({ projectId })

// Get transactions
api.funding.getTransactionsByProject({
  projectId,
  limit: 20
})

// Process pending payouts (scheduled)
api.scheduled.processPendingPayouts()
```

## FAQ

### Why the 7-day delay?
Security against fraudulent claims and time for dispute resolution.

### Can I get funds faster?
In production, no. The delay is mandatory for all projects.

### What if I never claim?
After 365 days, funds may be refunded to sponsors.

### Is the platform fee negotiable?
Currently fixed at 3% for all transactions.

### Can sponsors get refunds?
Only for unclaimed projects after 365 days, or bounty cancellations.
