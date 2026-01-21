# Governance Voting

Governance voting allows project owners to gather advisory input from sponsors on project direction and priorities.

## Key Principle

**All votes are advisory only.** Maintainers retain full authority to act (or not act) on vote results. The platform coordinates input; it never dictates decisions.

## Vote Types

### Advisory Poll
General feedback gathering from sponsors.
- "Should we pursue TypeScript migration?"
- "Which feature should we focus on next quarter?"

### Priority Vote
Rank issues or features by sponsor priority.
- Stack rank multiple options
- Helps prioritize backlogs
- Shows what sponsors care about most

### Direction Vote
Choose between strategic options.
- "REST API vs GraphQL?"
- "Monorepo vs multi-repo?"

## Creating a Vote

### Who Can Create Votes
Only the **primary maintainer** (project owner) can create governance votes.

### Steps to Create

1. Navigate to your project page
2. Click the "Governance" tab
3. Click "Create Vote"
4. Configure the vote:
   - **Type**: Advisory poll, priority vote, or direction vote
   - **Title**: Clear description of what's being decided
   - **Description**: Context and implications
   - **Options**: 2-10 voting options
   - **Duration**: 1-30 days (default: 7)
   - **Visibility**: Public or sponsor-only
   - **Voting Method**: Simple majority, ranked choice, or quadratic

### Draft vs Publish
- **Draft**: Vote is saved but not visible to sponsors
- **Publish**: Vote becomes active and sponsors can participate

## Voting Methods

### Simple Majority
- Each sponsor picks one option
- Option with most votes wins
- Good for binary decisions

### Ranked Choice
- Sponsors rank options in preference order
- Uses instant runoff counting
- Good for multiple competing options

### Quadratic Voting
- Sponsors spend attention tokens
- Voting power = √(tokens spent)
- Spending 4 tokens = 2 voting power
- Spending 9 tokens = 3 voting power
- Prevents whale dominance

## Voting Mechanics

### For Sponsors

1. Navigate to the project's Governance tab
2. Find an active vote
3. Click "Vote"
4. Make your selection(s)
5. Allocate attention tokens (for quadratic)
6. Submit your vote

### Re-voting
Sponsors can change their vote while the vote is active. The new vote replaces the previous one.

### Token Spending
- Tokens are spent when voting
- Spent tokens are consumed
- Tokens reset monthly regardless

## Vote Lifecycle

```
Draft → Active → Closed → Archived
```

### Draft
- Vote is being configured
- Not visible to sponsors
- Can be edited freely

### Active
- Vote is open for participation
- Sponsors can vote
- Results update in real-time
- Can be manually closed early

### Closed
- Voting period has ended
- Results are final
- Cannot be changed
- Still visible for reference

### Archived
- Historical vote
- Moved out of active views
- Still accessible for audit

## Auto-Closing

Votes automatically close when their duration expires. The scheduled job runs hourly to close expired votes and calculate final results.

## Viewing Results

### During Voting
- Real-time results shown (unless visibility is sponsor-only)
- Shows current vote counts and percentages

### After Closing
- Final results displayed
- Shows participation metrics
- Option breakdown with vote counts

### Result Components
- Option ID and label
- Total voting power (for quadratic)
- Vote count
- Percentage of total

## Best Practices

### For Project Owners

1. **Be specific** - Clear questions get useful answers
2. **Provide context** - Help sponsors make informed decisions
3. **Limit options** - 3-5 options usually optimal
4. **Set appropriate duration** - Allow time for participation
5. **Act on results** - Even if not following the majority, explain why

### For Sponsors

1. **Read descriptions** - Understand implications before voting
2. **Use tokens strategically** - Quadratic voting rewards spreading
3. **Participate regularly** - Your input shapes project direction
4. **Check results** - See how your votes compared

## Governance Tab Features

The Governance tab shows:
- **Active votes**: Currently open for voting
- **Closed votes**: Recently completed
- **Draft votes**: (Owner only) Work in progress
- **Attention token budget**: Your remaining tokens
- **Voting power summary**: Your influence

## API Reference

```typescript
// Create a vote
api.governanceVotes.create({
  projectId,
  type: "advisory_poll",
  title: "Feature Priority",
  description: "Which feature should we build next?",
  options: [
    { id: "1", label: "Dark mode", description: "Add dark theme support" },
    { id: "2", label: "API v2", description: "Redesign the API" }
  ],
  durationDays: 7,
  visibility: "public",
  votingMethod: "quadratic",
  publishImmediately: true
})

// Cast a vote
api.governanceVotes.castVote({
  voteId,
  optionId: "1",
  tokensToSpend: 9
})

// Get vote results
api.governanceVotes.getVoteResults({ voteId })
```

## Transparency

All governance activities are logged and auditable:
- Vote creation and modification
- Individual votes (anonymized or not based on settings)
- Result calculations
- Maintainer responses to results
