"use server";

/**
 * Stripe Subscription Integration (Stub)
 *
 * This module provides placeholder functions for Stripe subscription management.
 * Replace with actual Stripe SDK calls when integrating billing.
 */

export interface CreateSubscriptionParams {
  projectId: string;
  sponsorId: string;
  amountCents: number;
  currency?: string;
}

export interface CreateSubscriptionResult {
  success: boolean;
  subscriptionId?: string;
  clientSecret?: string;
  error?: string;
}

export interface CancelSubscriptionParams {
  subscriptionId: string;
  cancelAtPeriodEnd?: boolean;
}

export interface PauseSubscriptionParams {
  subscriptionId: string;
  resumeAt?: Date;
}

export interface SubscriptionDetails {
  id: string;
  status: "active" | "paused" | "canceled" | "past_due" | "incomplete";
  amountCents: number;
  currency: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
}

/**
 * Create a new recurring subscription for a project sponsorship.
 * Stub: Returns a mock subscription ID.
 */
export async function createSubscription(
  params: CreateSubscriptionParams
): Promise<CreateSubscriptionResult> {
  // TODO: Replace with actual Stripe SDK call
  // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  // const subscription = await stripe.subscriptions.create({...});

  console.log("[STRIPE STUB] Creating subscription:", params);

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Return mock success
  const mockSubscriptionId = `sub_mock_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

  return {
    success: true,
    subscriptionId: mockSubscriptionId,
    clientSecret: `cs_mock_${mockSubscriptionId}`,
  };
}

/**
 * Cancel an existing subscription.
 * Stub: Always returns success.
 */
export async function cancelSubscription(
  params: CancelSubscriptionParams
): Promise<{ success: boolean; error?: string }> {
  console.log("[STRIPE STUB] Canceling subscription:", params);

  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    success: true,
  };
}

/**
 * Pause an active subscription.
 * Stub: Always returns success.
 */
export async function pauseSubscription(
  params: PauseSubscriptionParams
): Promise<{ success: boolean; error?: string }> {
  console.log("[STRIPE STUB] Pausing subscription:", params);

  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    success: true,
  };
}

/**
 * Resume a paused subscription.
 * Stub: Always returns success.
 */
export async function resumeSubscription(
  subscriptionId: string
): Promise<{ success: boolean; error?: string }> {
  console.log("[STRIPE STUB] Resuming subscription:", subscriptionId);

  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    success: true,
  };
}

/**
 * Get details for a subscription.
 * Stub: Returns mock subscription data.
 */
export async function getSubscriptionDetails(
  subscriptionId: string
): Promise<SubscriptionDetails | null> {
  console.log("[STRIPE STUB] Getting subscription details:", subscriptionId);

  await new Promise((resolve) => setTimeout(resolve, 200));

  // Return mock subscription
  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  return {
    id: subscriptionId,
    status: "active",
    amountCents: 2500, // $25.00
    currency: "usd",
    currentPeriodStart: now,
    currentPeriodEnd: periodEnd,
    cancelAtPeriodEnd: false,
  };
}

/**
 * Update the subscription amount.
 * Stub: Always returns success.
 */
export async function updateSubscriptionAmount(
  subscriptionId: string,
  newAmountCents: number
): Promise<{ success: boolean; error?: string }> {
  console.log("[STRIPE STUB] Updating subscription amount:", {
    subscriptionId,
    newAmountCents,
  });

  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    success: true,
  };
}
