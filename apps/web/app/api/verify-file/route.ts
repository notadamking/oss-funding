import { NextRequest, NextResponse } from "next/server";

/**
 * API route to check if a verification file exists in a repository.
 * This avoids CORS issues when fetching from raw.githubusercontent.com
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const provider = searchParams.get("provider") || "github";
  const owner = searchParams.get("owner");
  const repo = searchParams.get("repo");
  const branch = searchParams.get("branch") || "main";

  if (!owner || !repo) {
    return NextResponse.json(
      { error: "Missing owner or repo parameter" },
      { status: 400 }
    );
  }

  // Build the raw file URL based on provider
  const fileUrl =
    provider === "github"
      ? `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/.well-known/oss-funding.json`
      : `https://gitlab.com/${owner}/${repo}/-/raw/${branch}/.well-known/oss-funding.json`;

  try {
    const response = await fetch(fileUrl, {
      headers: {
        "User-Agent": "oss-funding-platform",
      },
      // Disable caching
      cache: "no-store",
    });

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json(
          { found: false, error: "File not found" },
          { status: 200 }
        );
      }
      return NextResponse.json(
        { found: false, error: `Failed to fetch file: ${response.status}` },
        { status: 200 }
      );
    }

    const content = await response.text();

    try {
      const jsonContent = JSON.parse(content);
      return NextResponse.json({
        found: true,
        content: jsonContent,
        verification: jsonContent.verification || null,
      });
    } catch {
      return NextResponse.json(
        { found: true, error: "Invalid JSON format", rawContent: content.slice(0, 500) },
        { status: 200 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { found: false, error: error instanceof Error ? error.message : "Network error" },
      { status: 500 }
    );
  }
}
