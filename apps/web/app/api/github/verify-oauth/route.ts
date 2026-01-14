import { NextRequest, NextResponse } from "next/server";

/**
 * Initiates the GitHub OAuth flow for repository verification.
 * This is a separate OAuth flow from the main auth that requests the 'repo' scope
 * to verify admin access to repositories.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const owner = searchParams.get("owner");
  const repo = searchParams.get("repo");
  const returnUrl = searchParams.get("returnUrl");

  if (!owner || !repo) {
    return NextResponse.json(
      { error: "Missing owner or repo parameter" },
      { status: 400 }
    );
  }

  // Use dedicated verification credentials if available, otherwise fall back to main auth credentials
  const clientId = process.env.GITHUB_VERIFY_CLIENT_ID || process.env.AUTH_GITHUB_ID;
  if (!clientId) {
    return NextResponse.json(
      { error: "GitHub OAuth not configured. Set GITHUB_VERIFY_CLIENT_ID or AUTH_GITHUB_ID in .env.local" },
      { status: 500 }
    );
  }

  // Generate a state parameter to prevent CSRF and store verification context
  const state = Buffer.from(
    JSON.stringify({
      owner,
      repo,
      returnUrl: returnUrl || `/projects/claim/confirm?provider=github&owner=${owner}&name=${repo}&method=oauth`,
      timestamp: Date.now(),
    })
  ).toString("base64url");

  // Construct GitHub OAuth URL with repo scope
  const githubAuthUrl = new URL("https://github.com/login/oauth/authorize");
  githubAuthUrl.searchParams.set("client_id", clientId);
  githubAuthUrl.searchParams.set("redirect_uri", `${request.nextUrl.origin}/api/github/verify-callback`);
  githubAuthUrl.searchParams.set("scope", "repo");
  githubAuthUrl.searchParams.set("state", state);

  return NextResponse.redirect(githubAuthUrl.toString());
}
