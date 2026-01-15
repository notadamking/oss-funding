/**
 * Development Mode Utilities
 * Per SPEC.md Section 2.7: Development Mode
 *
 * Allows accelerated project claiming and testing features in development.
 * NEVER enabled in production.
 */

/**
 * Check if development mode is enabled
 * Development mode is ONLY enabled when:
 * 1. DEV_MODE env variable is explicitly set to "true"
 * 2. NODE_ENV is "development" (extra safety check)
 */
export function isDevModeEnabled(): boolean {
  // Extra safety: Never enable in production
  if (process.env.NODE_ENV === "production") {
    return false;
  }

  return process.env.DEV_MODE === "true";
}

/**
 * Get the delayed payout period in milliseconds
 * In dev mode: 1 minute (for testing)
 * In production: 7 days
 */
export function getDelayedPayoutPeriodMs(): number {
  if (isDevModeEnabled()) {
    // 1 minute in dev mode for fast testing
    return 60 * 1000;
  }

  // 7 days in production
  return 7 * 24 * 60 * 60 * 1000;
}

/**
 * Get the delayed payout period in days (for display)
 */
export function getDelayedPayoutPeriodDays(): number {
  if (isDevModeEnabled()) {
    return 0; // Show as instant in dev mode
  }
  return 7;
}

/**
 * Check if a project should skip the payout delay
 * Used for testing project owner features without waiting
 */
export function shouldSkipPayoutDelay(claimedAt: number): boolean {
  if (!isDevModeEnabled()) {
    return false;
  }

  const now = Date.now();
  const delayPeriod = getDelayedPayoutPeriodMs();

  return now >= claimedAt + delayPeriod;
}

/**
 * Get dev mode warning message for UI
 */
export function getDevModeWarning(): string | null {
  if (!isDevModeEnabled()) {
    return null;
  }

  return "Development mode is enabled. Payout delays are reduced for testing. This project cannot receive real funds.";
}

/**
 * Dev mode configuration for display
 */
export interface DevModeConfig {
  enabled: boolean;
  payoutDelayMs: number;
  payoutDelayDays: number;
  warning: string | null;
}

export function getDevModeConfig(): DevModeConfig {
  return {
    enabled: isDevModeEnabled(),
    payoutDelayMs: getDelayedPayoutPeriodMs(),
    payoutDelayDays: getDelayedPayoutPeriodDays(),
    warning: getDevModeWarning(),
  };
}
