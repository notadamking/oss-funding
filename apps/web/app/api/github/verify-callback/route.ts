import { NextRequest, NextResponse } from "next/server";

interface StatePayload {
  owner: string;
  repo: string;
  returnUrl: string;
  timestamp: number;
}

/**
 * Callback handler for GitHub OAuth verification flow.
 * Exchanges the code for a token, verifies admin access, and redirects back.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  // Handle OAuth errors
  if (error) {
    const errorDescription = searchParams.get("error_description") || "Unknown error";
    return NextResponse.redirect(
      `${request.nextUrl.origin}/projects/claim?error=${encodeURIComponent(errorDescription)}`
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(
      `${request.nextUrl.origin}/projects/claim?error=${encodeURIComponent("Missing authorization code")}`
    );
  }

  // Decode state
  let statePayload: StatePayload;
  try {
    statePayload = JSON.parse(Buffer.from(state, "base64url").toString());
  } catch {
    return NextResponse.redirect(
      `${request.nextUrl.origin}/projects/claim?error=${encodeURIComponent("Invalid state parameter")}`
    );
  }

  // Validate state timestamp (expire after 10 minutes)
  if (Date.now() - statePayload.timestamp > 10 * 60 * 1000) {
    return NextResponse.redirect(
      `${request.nextUrl.origin}/projects/claim?error=${encodeURIComponent("Authorization expired, please try again")}`
    );
  }

  // Use dedicated verification credentials if available, otherwise fall back to main auth credentials
  const clientId = process.env.GITHUB_VERIFY_CLIENT_ID || process.env.AUTH_GITHUB_ID;
  const clientSecret = process.env.GITHUB_VERIFY_CLIENT_SECRET || process.env.AUTH_GITHUB_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      `${request.nextUrl.origin}/projects/claim?error=${encodeURIComponent("GitHub OAuth not configured. Set GITHUB_VERIFY_CLIENT_ID/SECRET or AUTH_GITHUB_ID/SECRET in .env.local")}`
    );
  }

  try {
    // Exchange code for access token
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (tokenData.error) {
      return NextResponse.redirect(
        `${request.nextUrl.origin}/projects/claim?error=${encodeURIComponent(tokenData.error_description || tokenData.error)}`
      );
    }

    const accessToken = tokenData.access_token;

    // Check if user has admin access to the repository
    const repoResponse = await fetch(
      `https://api.github.com/repos/${statePayload.owner}/${statePayload.repo}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
      }
    );

    if (!repoResponse.ok) {
      if (repoResponse.status === 404) {
        return NextResponse.redirect(
          `${request.nextUrl.origin}/projects/claim?error=${encodeURIComponent("Repository not found or you do not have access")}`
        );
      }
      return NextResponse.redirect(
        `${request.nextUrl.origin}/projects/claim?error=${encodeURIComponent("Failed to verify repository access")}`
      );
    }

    const repoData = await repoResponse.json();

    // Check for admin permission
    // The permissions object is only present when using an authenticated request
    const hasAdminAccess = repoData.permissions?.admin === true;

    if (!hasAdminAccess) {
      return NextResponse.redirect(
        `${request.nextUrl.origin}/projects/claim?error=${encodeURIComponent("You do not have admin access to this repository. Only repository administrators can claim projects via OAuth.")}`
      );
    }

    // Get the authenticated user's info
    const userResponse = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    const userData = await userResponse.json();
    const githubUsername = userData.login;

    // Create a verification token that includes proof of admin access
    const verificationToken = Buffer.from(
      JSON.stringify({
        owner: statePayload.owner,
        repo: statePayload.repo,
        githubUsername,
        githubUserId: userData.id,
        verifiedAt: Date.now(),
        hasAdminAccess: true,
      })
    ).toString("base64url");

    // Redirect back with verification success
    const returnUrl = new URL(statePayload.returnUrl, request.nextUrl.origin);
    returnUrl.searchParams.set("oauth_verified", "true");
    returnUrl.searchParams.set("verification_token", verificationToken);

    return NextResponse.redirect(returnUrl.toString());
  } catch (error) {
    console.error("OAuth verification error:", error);
    return NextResponse.redirect(
      `${request.nextUrl.origin}/projects/claim?error=${encodeURIComponent("An error occurred during verification")}`
    );
  }
}
