"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface FundingPool {
  availableBalance: number;
  pendingBalance: number;
  bufferBalance: number;
  totalReceived: number;
  totalPaidOut: number;
}

interface PoolStatsProps {
  pool: FundingPool | null | undefined;
  currency?: string;
  isLoading?: boolean;
}

function formatCurrency(cents: number, currency: string = "USD"): string {
  const amount = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
  }).format(amount);
}

export function PoolStats({ pool, currency = "USD", isLoading }: PoolStatsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Loading...
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-muted-foreground">--</p>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const availableBalance = pool?.availableBalance ?? 0;
  const pendingBalance = pool?.pendingBalance ?? 0;
  const totalReceived = pool?.totalReceived ?? 0;
  const totalPaidOut = pool?.totalPaidOut ?? 0;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Available Balance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">
            {formatCurrency(availableBalance, currency)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Ready for payout
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Pending Balance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">
            {formatCurrency(pendingBalance, currency)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            In 7-day holding period
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Received
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">
            {formatCurrency(totalReceived, currency)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            All-time contributions
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function PoolStatsMini({
  pool,
  currency = "USD",
}: {
  pool: FundingPool | null | undefined;
  currency?: string;
}) {
  const availableBalance = pool?.availableBalance ?? 0;
  const pendingBalance = pool?.pendingBalance ?? 0;
  const totalBalance = availableBalance + pendingBalance;

  return (
    <div className="flex items-center gap-4 text-sm">
      <div>
        <span className="text-muted-foreground">Pool: </span>
        <span className="font-medium">
          {formatCurrency(totalBalance, currency)}
        </span>
      </div>
      {pendingBalance > 0 && (
        <div>
          <span className="text-muted-foreground">Pending: </span>
          <span className="font-medium text-amber-600">
            {formatCurrency(pendingBalance, currency)}
          </span>
        </div>
      )}
    </div>
  );
}
