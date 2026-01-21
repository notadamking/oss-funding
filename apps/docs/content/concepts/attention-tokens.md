# Understanding Attention Tokens

Attention tokens are a mechanism for sponsors to signal priorities to maintainers without creating binding obligations.

## What Are Attention Tokens?

Attention tokens are:
- **Monthly allocations**: Given to sponsors based on their tier
- **Signals, not mandates**: Advisory input for maintainers
- **Consumable**: Spent when used, reset monthly
- **Quadratic**: Voting power scales with square root of tokens

## Token Allocation

Tokens are allocated based on sponsorship tier:

| Tier | Monthly Cost | Attention Tokens |
|------|--------------|------------------|
| Supporter | $5 | 5 |
| Bronze | $25 | 15 |
| Silver | $100 | 40 |
| Gold | $500 | 100 |
| Platinum | $2,000 | 300 |

Project owners can customize these allocations.

## Using Tokens

### On Issues/PRs
Signal which issues or PRs are important to you:
1. Navigate to the project page
2. Find an issue or PR
3. Click to assign tokens
4. Tokens are spent immediately

### On Packages
For projects with multiple packages:
1. Navigate to the Packages tab
2. Find a specific package
3. Assign tokens to indicate priority

### On Governance Votes
Participate in advisory voting:
1. Find an active governance vote
2. Click "Vote"
3. Choose your option
4. Allocate tokens to your vote
5. Tokens determine voting power

## Quadratic Voting

For governance votes, voting power is calculated as:

```
Voting Power = √(Tokens Spent)
```

Examples:
| Tokens Spent | Voting Power |
|--------------|--------------|
| 1 | 1 |
| 4 | 2 |
| 9 | 3 |
| 16 | 4 |
| 25 | 5 |
| 100 | 10 |

### Why Quadratic?

Quadratic voting:
- **Prevents whale dominance**: Large sponsors can't simply buy outcomes
- **Encourages spreading**: Better to vote on multiple things than all-in on one
- **Values intensity**: Still allows expressing strong preferences

## Token Reset

Tokens reset monthly:
- Tied to your sponsorship billing cycle
- Unused tokens do **not** roll over
- No carry-forward or accumulation
- "Use it or lose it" design

## Token Budget Display

Your token budget appears in:
- **Sponsor Dashboard**: Overall remaining tokens per project
- **Governance Tab**: Tokens available for voting
- **Issue/PR views**: Current allocation and remaining

## Best Practices

### For Sponsors

1. **Spread your tokens**: Don't concentrate all on one item
2. **Participate in votes**: Governance is where tokens matter most
3. **Check your budget**: Monitor remaining tokens throughout the month
4. **Be strategic**: Consider what's truly important to you

### For Maintainers

1. **Consider token signals**: Use as input, not mandate
2. **Track patterns**: High-token items may indicate community priorities
3. **Communicate**: Explain how you use token feedback
4. **Balance signals**: Tokens are one input among many

## Token Visibility

### What Maintainers See
- Total tokens on issues/PRs
- Token distribution across items
- Governance vote results with token power
- No individual sponsor breakdowns (privacy)

### What Sponsors See
- Their own token allocation
- Their remaining balance
- Their votes and assignments
- Aggregate results on governance

## Limitations

Tokens are **not**:
- Voting rights on project decisions
- Guarantees of maintainer action
- Transferable between sponsors
- Convertible to money

Tokens **are**:
- Advisory signals
- Input for prioritization
- Community sentiment indicators
- Engagement mechanisms

## Technical Details

### Storage
Tokens are tracked in:
- `sponsorshipTiers.attentionTokens`: Monthly allocation
- `voteResponses.tokensSpent`: Tokens used in governance
- `votes.attentionTokensUsed`: Tokens on issues/PRs

### Calculation
```typescript
// Get tier for sponsor
const tier = await api.tiers.getTierForAmount({
  projectId,
  amountCents: sponsorshipAmount
});

// Tokens available = tier.attentionTokens - spent this month
const available = tier.attentionTokens - spentThisMonth;

// Quadratic voting power
const votingPower = Math.sqrt(tokensToSpend);
```

## FAQ

### Do tokens affect maintainer pay?
No. Tokens are signals only. Maintainers receive funds regardless of token usage.

### Can I get more tokens?
Upgrade to a higher sponsorship tier for more tokens.

### What if I don't use my tokens?
They expire at the end of the month. No rollover.

### Can maintainers ignore tokens?
Yes. Tokens are advisory. Maintainers retain full authority.

### Are my token allocations public?
Individual allocations are private. Only aggregates are shown to maintainers.
