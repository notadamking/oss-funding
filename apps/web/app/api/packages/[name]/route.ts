import { NextRequest, NextResponse } from "next/server";
import { fetchNpmPackageMetadata, parseRepositoryUrl } from "@/lib/npm";

/**
 * Get NPM package metadata
 * GET /api/packages/:name
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;

  // Decode the package name (handles scoped packages like @org/pkg)
  const packageName = decodeURIComponent(name);

  const result = await fetchNpmPackageMetadata(packageName);

  if (result.error) {
    return NextResponse.json(
      { error: result.error },
      { status: result.error.includes("not found") ? 404 : 500 }
    );
  }

  // Parse repository info for convenience
  const repoInfo = parseRepositoryUrl(result.data?.repository);

  return NextResponse.json({
    ...result.data,
    parsedRepository: repoInfo,
  });
}
