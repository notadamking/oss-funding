import { NextResponse } from "next/server";
import { getDevModeConfig } from "@/lib/dev-mode";

/**
 * API endpoint to check dev mode status
 * Used by frontend to display appropriate warnings and adjust UI
 */
export async function GET() {
  const config = getDevModeConfig();

  return NextResponse.json(config);
}
