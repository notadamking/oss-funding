import { NextRequest, NextResponse } from "next/server";
import { parseRepoUrl, validateParsedRepo, fetchRepoMetadata } from "@/lib/repo";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const url = searchParams.get("url");

  if (!url) {
    return NextResponse.json(
      { error: "Missing 'url' query parameter" },
      { status: 400 }
    );
  }

  const parseResult = parseRepoUrl(url);
  if (!parseResult.success) {
    return NextResponse.json({ error: parseResult.error }, { status: 400 });
  }

  const validationError = validateParsedRepo(parseResult.repo);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const metadataResult = await fetchRepoMetadata(parseResult.repo);
  if (!metadataResult.success) {
    return NextResponse.json(
      { error: metadataResult.error },
      { status: metadataResult.statusCode ?? 500 }
    );
  }

  return NextResponse.json({
    repo: parseResult.repo,
    metadata: metadataResult.metadata,
  });
}
