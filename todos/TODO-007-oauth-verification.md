# TODO.md - OAuth Verification for Project Claiming

## PRD Reference
- `oauth-verification` (PRD.json)
- `project-claiming-ownership` (PRD.json - step 4)

## Implementation Plan

### Phase 1: Backend Infrastructure
- [x] Update PRD.json with OAuth verification feature
- [x] Configure GitHub OAuth flow with `repo` scope for permission checks
- [x] Create `/api/github/verify-oauth` endpoint to initiate OAuth flow
- [x] Create `/api/github/verify-callback` endpoint to handle callback and verify admin access

### Phase 2: Convex Backend
- [x] Add `githubCredentials` table to schema for OAuth token storage
- [x] Add `claimWithOAuth` mutation in `convex/projects.ts`
- [x] Create `convex/github.ts` with credential management functions
- [x] Fix user lookup to use `getAuthUserId` from @convex-dev/auth/server

### Phase 3: Frontend Integration
- [x] Enable OAuth verification option in `/projects/claim/verify` page
- [x] Implement OAuth verification flow in `/projects/claim/confirm` page
- [x] Add user feedback for success/failure states
- [x] Display GitHub username after successful verification
- [x] Add browser-compatible base64url decoding for verification token

### Phase 4: Edge Cases & Polish
- [x] Handle no admin access gracefully (redirect with error message)
- [x] Handle expired state tokens (10 minute expiry)
- [x] Handle GitHub API errors
- [x] Add appropriate error messages for all failure cases
- [x] Support separate `GITHUB_VERIFY_CLIENT_ID`/`GITHUB_VERIFY_CLIENT_SECRET` for verification OAuth app

## Status: Complete ✓

All items complete. OAuth verification is now fully functional as a verification method for claiming projects.

### Configuration
Requires a separate GitHub OAuth App with callback URL `/api/github/verify-callback`:
- `GITHUB_VERIFY_CLIENT_ID` - Client ID for verification OAuth app
- `GITHUB_VERIFY_CLIENT_SECRET` - Client secret for verification OAuth app

Falls back to `AUTH_GITHUB_ID`/`AUTH_GITHUB_SECRET` if dedicated credentials not set.
