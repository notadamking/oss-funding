import { NextRequest, NextResponse } from "next/server";
import { verifyPackageRepository } from "@/lib/npm";

/**
 * Verify a package belongs to a repository
 * POST /api/packages/verify
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { packageName, owner, repo } = body;

    if (!packageName || !owner || !repo) {
      return NextResponse.json(
        { error: "Missing required fields: packageName, owner, repo" },
        { status: 400 }
      );
    }

    const result = await verifyPackageRepository(packageName, owner, repo);

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}
