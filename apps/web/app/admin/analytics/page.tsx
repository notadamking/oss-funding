"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Mock analytics data
const FUNDING_TRENDS = [
  { month: "Aug", amount: 15000 },
  { month: "Sep", amount: 22000 },
  { month: "Oct", amount: 28000 },
  { month: "Nov", amount: 35000 },
  { month: "Dec", amount: 42000 },
  { month: "Jan", amount: 45234 },
];

const TOP_PROJECTS = [
  { name: "facebook/react", funding: 125000, sponsors: 89 },
  { name: "vercel/next.js", funding: 98500, sponsors: 67 },
  { name: "tailwindlabs/tailwindcss", funding: 45000, sponsors: 34 },
  { name: "microsoft/typescript", funding: 38000, sponsors: 28 },
  { name: "vuejs/vue", funding: 32000, sponsors: 25 },
];

const BOUNTY_STATS = {
  created: 156,
  completed: 89,
  completionRate: 57,
  avgPayout: 15000,
  totalPaid: 1335000,
};

const USER_GROWTH = [
  { month: "Aug", users: 120, sponsors: 45 },
  { month: "Sep", users: 180, sponsors: 72 },
  { month: "Oct", users: 250, sponsors: 98 },
  { month: "Nov", users: 310, sponsors: 145 },
  { month: "Dec", users: 380, sponsors: 198 },
  { month: "Jan", users: 450, sponsors: 256 },
];

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(cents / 100);
}

export default function AdminAnalyticsPage() {
  const [timeRange, setTimeRange] = useState("6m");

  const handleExport = (format: "csv" | "pdf") => {
    alert(`Export analytics as ${format.toUpperCase()} (Stub)`);
  };

  // Simple bar chart representation using divs
  const maxFunding = Math.max(...FUNDING_TRENDS.map((t) => t.amount));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground mt-2">
            Platform metrics and insights
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="3m">Last 3 months</SelectItem>
              <SelectItem value="6m">Last 6 months</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => handleExport("csv")}>
            Export CSV
          </Button>
          <Button variant="outline" onClick={() => handleExport("pdf")}>
            Export PDF
          </Button>
        </div>
      </div>

      {/* Funding Trends Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Funding Trends</CardTitle>
          <CardDescription>Monthly funding volume over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-end justify-between gap-2">
            {FUNDING_TRENDS.map((trend) => (
              <div
                key={trend.month}
                className="flex-1 flex flex-col items-center"
              >
                <div
                  className="w-full bg-primary rounded-t transition-all"
                  style={{
                    height: `${(trend.amount / maxFunding) * 200}px`,
                  }}
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {trend.month}
                </p>
                <p className="text-xs font-medium">
                  {formatCurrency(trend.amount * 100)}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Top Projects */}
        <Card>
          <CardHeader>
            <CardTitle>Top Funded Projects</CardTitle>
            <CardDescription>Projects with highest funding</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {TOP_PROJECTS.map((project, index) => (
                <div
                  key={project.name}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="w-6 justify-center">
                      {index + 1}
                    </Badge>
                    <div>
                      <p className="font-medium">{project.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {project.sponsors} sponsors
                      </p>
                    </div>
                  </div>
                  <p className="font-bold text-green-600">
                    {formatCurrency(project.funding * 100)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Bounty Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Bounty Analytics</CardTitle>
            <CardDescription>Bounty creation and completion</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="text-2xl font-bold">{BOUNTY_STATS.created}</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{BOUNTY_STATS.completed}</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground">Completion Rate</p>
                <p className="text-2xl font-bold">
                  {BOUNTY_STATS.completionRate}%
                </p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground">Avg. Payout</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(BOUNTY_STATS.avgPayout)}
                </p>
              </div>
            </div>
            <div className="pt-4 border-t">
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">Total Paid Out</p>
                <p className="text-xl font-bold text-green-600">
                  {formatCurrency(BOUNTY_STATS.totalPaid)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User Growth */}
      <Card>
        <CardHeader>
          <CardTitle>User Growth</CardTitle>
          <CardDescription>New users and sponsors over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {USER_GROWTH.map((month) => (
              <div key={month.month} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{month.month}</span>
                  <span className="text-muted-foreground">
                    {month.users} users / {month.sponsors} sponsors
                  </span>
                </div>
                <div className="flex gap-1 h-4">
                  <div
                    className="bg-primary rounded"
                    style={{ width: `${(month.users / 500) * 100}%` }}
                    title={`${month.users} users`}
                  />
                  <div
                    className="bg-green-500 rounded"
                    style={{ width: `${(month.sponsors / 500) * 100}%` }}
                    title={`${month.sponsors} sponsors`}
                  />
                </div>
              </div>
            ))}
            <div className="flex gap-4 text-xs pt-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-primary rounded" />
                <span>Total Users</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded" />
                <span>Active Sponsors</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
