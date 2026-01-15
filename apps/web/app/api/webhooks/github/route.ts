import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

/**
 * GitHub Webhook Handler
 *
 * Handles the following events:
 * - repository: ownership/collaborator changes
 * - member: collaborator added/removed
 * - issues: issue opened/closed/labeled
 * - pull_request: PR opened/merged/closed
 */

const GITHUB_WEBHOOK_SECRET = process.env.GITHUB_WEBHOOK_SECRET || "";

function verifySignature(payload: string, signature: string): boolean {
  if (!GITHUB_WEBHOOK_SECRET) {
    console.warn("GITHUB_WEBHOOK_SECRET not configured - skipping verification");
    return true; // Allow in development
  }

  const hmac = crypto.createHmac("sha256", GITHUB_WEBHOOK_SECRET);
  const digest = `sha256=${hmac.update(payload).digest("hex")}`;
  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature));
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.text();
    const signature = request.headers.get("x-hub-signature-256") || "";
    const event = request.headers.get("x-github-event") || "";
    const deliveryId = request.headers.get("x-github-delivery") || "";

    // Verify webhook signature
    if (GITHUB_WEBHOOK_SECRET && !verifySignature(payload, signature)) {
      console.error("Invalid webhook signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const data = JSON.parse(payload);

    console.log(`[GitHub Webhook] Event: ${event}, Delivery: ${deliveryId}`);

    switch (event) {
      case "repository":
        await handleRepositoryEvent(data);
        break;

      case "member":
        await handleMemberEvent(data);
        break;

      case "issues":
        await handleIssuesEvent(data);
        break;

      case "pull_request":
        await handlePullRequestEvent(data);
        break;

      case "ping":
        console.log("[GitHub Webhook] Ping received");
        break;

      default:
        console.log(`[GitHub Webhook] Unhandled event: ${event}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[GitHub Webhook] Error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

async function handleRepositoryEvent(data: {
  action: string;
  repository: {
    id: number;
    full_name: string;
    owner: { login: string };
  };
  sender: { login: string; id: number };
}) {
  const { action, repository, sender } = data;

  console.log(
    `[GitHub Webhook] Repository ${action}: ${repository.full_name} by ${sender.login}`
  );

  // Handle ownership transfer
  if (action === "transferred") {
    // TODO: Update project ownership in Convex
    // - Mark existing maintainers for review
    // - Trigger 7-day delayed payout for pending funds
    // - Send notifications to previous and new owners
    console.log(
      `[GitHub Webhook] Repository transferred: ${repository.full_name}`
    );
  }

  // Handle archival
  if (action === "archived") {
    // TODO: Update project status in Convex
    console.log(`[GitHub Webhook] Repository archived: ${repository.full_name}`);
  }

  // Handle deletion
  if (action === "deleted") {
    // TODO: Handle project deletion
    // - Mark project as archived
    // - Notify maintainers about pending funds
    console.log(`[GitHub Webhook] Repository deleted: ${repository.full_name}`);
  }
}

async function handleMemberEvent(data: {
  action: string;
  member: { login: string; id: number };
  repository: { id: number; full_name: string };
  sender: { login: string; id: number };
}) {
  const { action, member, repository, sender } = data;

  console.log(
    `[GitHub Webhook] Member ${action}: ${member.login} on ${repository.full_name}`
  );

  // Handle collaborator changes
  if (action === "added") {
    // TODO: Optionally sync new collaborator to Convex
    console.log(`[GitHub Webhook] Collaborator added: ${member.login}`);
  }

  if (action === "removed") {
    // TODO: Check if removed member is a project maintainer
    // - Update maintainer status
    // - Notify remaining maintainers
    console.log(`[GitHub Webhook] Collaborator removed: ${member.login}`);
  }
}

async function handleIssuesEvent(data: {
  action: string;
  issue: {
    number: number;
    title: string;
    state: string;
    html_url: string;
    user: { login: string; id: number };
  };
  repository: { id: number; full_name: string };
  sender: { login: string; id: number };
}) {
  const { action, issue, repository } = data;

  console.log(
    `[GitHub Webhook] Issue ${action}: #${issue.number} on ${repository.full_name}`
  );

  // Handle issue closed (for bounty eligibility)
  if (action === "closed") {
    // TODO: Check if issue has an open bounty
    // - If closed via merged PR, mark bounty as claimable
    // - Notify bounty creator and potential claimers
    console.log(
      `[GitHub Webhook] Issue closed: #${issue.number} - checking bounties`
    );
  }
}

async function handlePullRequestEvent(data: {
  action: string;
  pull_request: {
    number: number;
    title: string;
    state: string;
    merged: boolean;
    html_url: string;
    user: { login: string; id: number };
    merge_commit_sha?: string;
  };
  repository: { id: number; full_name: string };
  sender: { login: string; id: number };
}) {
  const { action, pull_request, repository } = data;

  console.log(
    `[GitHub Webhook] PR ${action}: #${pull_request.number} on ${repository.full_name}`
  );

  // Handle PR merged
  if (action === "closed" && pull_request.merged) {
    // TODO: Check for bounties linked to this PR or its issues
    // - Mark PR bounties as completed
    // - Check if any issues were closed by this PR
    // - Award bounties to PR author
    console.log(
      `[GitHub Webhook] PR merged: #${pull_request.number} - processing bounties`
    );
  }
}
