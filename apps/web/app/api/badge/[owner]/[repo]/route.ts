import { NextRequest, NextResponse } from "next/server";

/**
 * Badge Generation API
 *
 * Generates SVG badges for projects showing funding status.
 * Usage: /api/badge/[owner]/[repo]?style=flat&type=funding
 */

interface BadgeParams {
  params: Promise<{
    owner: string;
    repo: string;
  }>;
}

type BadgeStyle = "flat" | "flat-square" | "plastic";
type BadgeType = "funding" | "sponsors" | "risk" | "runway";

function generateSVG(
  label: string,
  value: string,
  color: string,
  style: BadgeStyle
): string {
  const labelWidth = label.length * 6.5 + 10;
  const valueWidth = value.length * 6.5 + 10;
  const totalWidth = labelWidth + valueWidth;

  const radius = style === "flat-square" ? 0 : style === "plastic" ? 4 : 3;
  const gradient = style === "plastic";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="20" viewBox="0 0 ${totalWidth} 20">
  ${
    gradient
      ? `<defs>
    <linearGradient id="smooth" x2="0" y2="100%">
      <stop offset="0" stop-color="#fff" stop-opacity=".7"/>
      <stop offset=".1" stop-color="#aaa" stop-opacity=".1"/>
      <stop offset=".9" stop-color="#000" stop-opacity=".3"/>
      <stop offset="1" stop-color="#000" stop-opacity=".5"/>
    </linearGradient>
  </defs>`
      : ""
  }
  <rect rx="${radius}" width="${totalWidth}" height="20" fill="#555"/>
  <rect rx="${radius}" x="${labelWidth}" width="${valueWidth}" height="20" fill="${color}"/>
  ${gradient ? `<rect rx="${radius}" width="${totalWidth}" height="20" fill="url(#smooth)"/>` : ""}
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
    <text x="${labelWidth / 2}" y="14" fill="#010101" fill-opacity=".3">${label}</text>
    <text x="${labelWidth / 2}" y="13">${label}</text>
    <text x="${labelWidth + valueWidth / 2}" y="14" fill="#010101" fill-opacity=".3">${value}</text>
    <text x="${labelWidth + valueWidth / 2}" y="13">${value}</text>
  </g>
</svg>`;
}

function formatCurrency(cents: number): string {
  if (cents >= 100000) {
    return `$${(cents / 100000).toFixed(1)}k`;
  }
  return `$${(cents / 100).toFixed(0)}`;
}

function getRiskColor(level: "low" | "medium" | "high"): string {
  switch (level) {
    case "low":
      return "#4c1";
    case "medium":
      return "#dfb317";
    case "high":
      return "#e05d44";
  }
}

export async function GET(request: NextRequest, { params }: BadgeParams) {
  const { owner, repo } = await params;
  const searchParams = request.nextUrl.searchParams;

  const style = (searchParams.get("style") as BadgeStyle) || "flat";
  const type = (searchParams.get("type") as BadgeType) || "funding";

  // TODO: Fetch actual project data from Convex
  // For now, return mock data
  const mockData = {
    totalFundingCents: 125000,
    sponsorCount: 89,
    riskLevel: "low" as const,
    runwayMonths: 8,
  };

  let svg: string;

  switch (type) {
    case "funding":
      svg = generateSVG(
        "funding",
        formatCurrency(mockData.totalFundingCents),
        "#4c1",
        style
      );
      break;

    case "sponsors":
      svg = generateSVG(
        "sponsors",
        mockData.sponsorCount.toString(),
        "#007ec6",
        style
      );
      break;

    case "risk":
      svg = generateSVG(
        "OSS risk",
        mockData.riskLevel,
        getRiskColor(mockData.riskLevel),
        style
      );
      break;

    case "runway":
      svg = generateSVG(
        "runway",
        mockData.runwayMonths ? `${mockData.runwayMonths} months` : "N/A",
        mockData.runwayMonths && mockData.runwayMonths >= 6 ? "#4c1" : "#dfb317",
        style
      );
      break;

    default:
      svg = generateSVG("funding", formatCurrency(mockData.totalFundingCents), "#4c1", style);
  }

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=300", // Cache for 5 minutes
    },
  });
}
