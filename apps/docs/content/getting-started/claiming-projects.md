# Claiming Your Project

This guide walks you through the process of claiming your open source project on the OSS Funding platform.

## Prerequisites

- A GitHub or GitLab account with admin access to the repository
- The repository must be public

## Verification Methods

There are two ways to verify your ownership:

### OAuth Verification (Recommended)

The fastest method if you have admin access to the repository.

1. Navigate to `/projects/claim`
2. Enter your repository URL (e.g., `https://github.com/owner/repo` or `owner/repo`)
3. Click "Continue to Verification"
4. Select "OAuth Verification"
5. Authorize the platform to verify your admin access
6. Your project is claimed instantly

### Token File Verification

Use this method if OAuth isn't available or you prefer not to grant OAuth access.

1. Navigate to `/projects/claim`
2. Enter your repository URL
3. Click "Continue to Verification"
4. Select "File Verification"
5. Create a file at `.well-known/oss-funding.json` in your repository
6. Copy the verification token provided
7. Add the token to the file:
   ```json
   {
     "verification": "your-token-here"
   }
   ```
8. Commit and push to your default branch
9. Click "Verify" to complete claiming

## 7-Day Payout Delay

After claiming, your project enters a **7-day delayed payout period**. This is a security measure to:

- Prevent fraudulent claims
- Allow verification of ownership
- Propagate downstream allocations

During this period:
- You can receive sponsorships
- Funds accumulate in a pending balance
- You cannot withdraw funds

After 7 days, funds move to your available balance and can be withdrawn.

> **Development Mode**: In development environments, this delay is reduced to 1 minute for testing purposes.

## Ownership Classification

After claiming, you'll be asked to classify the project ownership:

### Owner Type
- **Individual**: Single person maintaining the project
- **Community**: Group of maintainers without formal organization
- **Company**: Legal entity (corporation, LLC, etc.)

### Company Type (if applicable)
- **For-profit**: Standard commercial corporation
- **Public benefit**: Public benefit corporation (PBC) or B-Corp
- **Non-profit**: 501(c)(3) or equivalent

This classification:
- Appears on your project page
- Helps sponsors make informed decisions
- Is visible in governance dashboards
- Can be changed (requires re-verification)

## After Claiming

Once your project is claimed, you can:

1. **Set up sponsorship tiers** - Define funding levels with benefits
2. **Link packages** - Connect NPM packages to your project
3. **Create bounties** - Offer rewards for PR reviews
4. **Configure downstream funding** - Allocate funds to dependencies
5. **Create governance votes** - Get sponsor input on priorities

## Maintainer Sync

The platform automatically syncs maintainers from your GitHub repository:

- **Initial sync**: Happens immediately upon claiming
- **Daily sync**: Scheduled job updates maintainer list
- **Manual sync**: Click "Refresh from GitHub" anytime

GitHub collaborators with write or admin access are added as pending maintainers. The primary maintainer (you) can then activate or remove them.

## Fork Handling

If you claim a forked repository:
- It's treated as an independent project
- No funding, badges, or classification is inherited from the parent
- You must set up everything fresh

## Troubleshooting

### OAuth verification failed
- Ensure you have admin access to the repository
- Try revoking and re-authorizing the OAuth connection
- Check that the repository is public

### Token file not found
- Verify the file is at `.well-known/oss-funding.json` (exact path)
- Ensure you pushed to the default branch
- Wait a few seconds for GitHub's cache to update
- Check the file contains valid JSON

### Already claimed
- Contact the current owner or platform support
- Provide proof of ownership for dispute resolution
