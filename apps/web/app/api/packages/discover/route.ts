import { NextRequest, NextResponse } from "next/server";
import { discoverPackagesForRepo } from "@/lib/npm";

/**
 * Discover NPM packages for a repository
 * GET /api/packages/discover?owner=xxx&repo=xxx
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const owner = searchParams.get("owner");
  const repo = searchParams.get("repo");
  const limit = parseInt(searchParams.get("limit") || "20", 10);

  if (!owner || !repo) {
    return NextResponse.json(
      { error: "Missing owner or repo parameter" },
      { status: 400 }
    );
  }

  const result = await discoverPackagesForRepo(owner, repo, limit);

  if (result.error) {
    return NextResponse.json(
      { packages: result.packages, error: result.error },
      { status: 200 } // Still return packages even if there was an error
    );
  }

  return NextResponse.json({
    packages: result.packages,
  });
}
