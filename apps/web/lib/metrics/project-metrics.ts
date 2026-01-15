/**
 * Project Metrics Calculations
 *
 * Calculates sustainability, risk, and health metrics for projects.
 */

export interface ProjectMetrics {
  sustainability: {
    runwayMonths: number | null;
    monthlyBurn: number;
    currentPool: number;
  };
  busFactor: {
    score: number;
    criticalMaintainers: number;
    totalMaintainers: number;
    warning: boolean;
  };
  ossRiskScore: {
    level: "low" | "medium" | "high";
    score: number;
    factors: {
      funding: number;
      maintainers: number;
      activity: number;
    };
  };
  dependencyImpact: {
    dependentCount: number;
    totalFundingReceived: number;
  };
  activity: {
    score: number;
    recentCommits: number;
    recentPRs: number;
    recentIssuesClosed: number;
  };
}

interface ProjectData {
  currentPoolCents: number;
  monthlySpendCents: number;
  maintainerCount: number;
  activeMaintainerCount: number;
  dependentProjectCount: number;
  totalFundingReceivedCents: number;
  recentCommits: number;
  recentMergedPRs: number;
  recentIssuesClosed: number;
  lastActivityDaysAgo: number;
}

/**
 * Calculate sustainability runway in months
 */
export function calculateRunway(
  currentPoolCents: number,
  monthlySpendCents: number
): number | null {
  if (monthlySpendCents <= 0) return null;
  return Math.floor(currentPoolCents / monthlySpendCents);
}

/**
 * Calculate bus factor score
 * Bus factor measures how many key maintainers the project would need to lose
 * before it becomes unmaintainable.
 */
export function calculateBusFactor(
  maintainerCount: number,
  activeMaintainerCount: number
): { score: number; warning: boolean } {
  // Bus factor is essentially the number of active maintainers
  // with more weight given to projects with multiple active contributors
  const score = Math.min(activeMaintainerCount, 5); // Cap at 5

  return {
    score,
    warning: activeMaintainerCount <= 1,
  };
}

/**
 * Calculate OSS Risk Score
 * Combines funding health, maintainer count, and activity into a risk assessment.
 *
 * Lower score = higher risk
 * - 0-33: High risk
 * - 34-66: Medium risk
 * - 67-100: Low risk
 */
export function calculateOSSRiskScore(data: {
  runwayMonths: number | null;
  activeMaintainerCount: number;
  lastActivityDaysAgo: number;
  hasRecurringFunding: boolean;
}): { level: "low" | "medium" | "high"; score: number; factors: { funding: number; maintainers: number; activity: number } } {
  // Funding factor (0-100)
  let fundingScore = 0;
  if (data.runwayMonths !== null) {
    if (data.runwayMonths >= 12) fundingScore = 100;
    else if (data.runwayMonths >= 6) fundingScore = 75;
    else if (data.runwayMonths >= 3) fundingScore = 50;
    else if (data.runwayMonths >= 1) fundingScore = 25;
  }
  if (data.hasRecurringFunding) fundingScore = Math.min(100, fundingScore + 20);

  // Maintainer factor (0-100)
  let maintainerScore = 0;
  if (data.activeMaintainerCount >= 5) maintainerScore = 100;
  else if (data.activeMaintainerCount >= 3) maintainerScore = 75;
  else if (data.activeMaintainerCount >= 2) maintainerScore = 50;
  else if (data.activeMaintainerCount >= 1) maintainerScore = 25;

  // Activity factor (0-100)
  let activityScore = 100;
  if (data.lastActivityDaysAgo > 365) activityScore = 0;
  else if (data.lastActivityDaysAgo > 180) activityScore = 25;
  else if (data.lastActivityDaysAgo > 90) activityScore = 50;
  else if (data.lastActivityDaysAgo > 30) activityScore = 75;

  // Weighted average
  const weightedScore = fundingScore * 0.4 + maintainerScore * 0.3 + activityScore * 0.3;

  let level: "low" | "medium" | "high";
  if (weightedScore >= 67) level = "low";
  else if (weightedScore >= 34) level = "medium";
  else level = "high";

  return {
    level,
    score: Math.round(weightedScore),
    factors: {
      funding: fundingScore,
      maintainers: maintainerScore,
      activity: activityScore,
    },
  };
}

/**
 * Calculate activity score based on recent GitHub activity
 */
export function calculateActivityScore(data: {
  recentCommits: number;
  recentMergedPRs: number;
  recentIssuesClosed: number;
}): number {
  // Normalize each metric to 0-100
  const commitScore = Math.min(100, data.recentCommits * 2); // 50+ commits = 100
  const prScore = Math.min(100, data.recentMergedPRs * 10); // 10+ PRs = 100
  const issueScore = Math.min(100, data.recentIssuesClosed * 5); // 20+ issues = 100

  return Math.round((commitScore + prScore + issueScore) / 3);
}

/**
 * Calculate all metrics for a project
 */
export function calculateProjectMetrics(data: ProjectData): ProjectMetrics {
  const runwayMonths = calculateRunway(data.currentPoolCents, data.monthlySpendCents);
  const busFactor = calculateBusFactor(data.maintainerCount, data.activeMaintainerCount);
  const ossRisk = calculateOSSRiskScore({
    runwayMonths,
    activeMaintainerCount: data.activeMaintainerCount,
    lastActivityDaysAgo: data.lastActivityDaysAgo,
    hasRecurringFunding: data.monthlySpendCents > 0,
  });
  const activityScore = calculateActivityScore({
    recentCommits: data.recentCommits,
    recentMergedPRs: data.recentMergedPRs,
    recentIssuesClosed: data.recentIssuesClosed,
  });

  return {
    sustainability: {
      runwayMonths,
      monthlyBurn: data.monthlySpendCents / 100,
      currentPool: data.currentPoolCents / 100,
    },
    busFactor: {
      score: busFactor.score,
      criticalMaintainers: data.activeMaintainerCount,
      totalMaintainers: data.maintainerCount,
      warning: busFactor.warning,
    },
    ossRiskScore: ossRisk,
    dependencyImpact: {
      dependentCount: data.dependentProjectCount,
      totalFundingReceived: data.totalFundingReceivedCents / 100,
    },
    activity: {
      score: activityScore,
      recentCommits: data.recentCommits,
      recentPRs: data.recentMergedPRs,
      recentIssuesClosed: data.recentIssuesClosed,
    },
  };
}
