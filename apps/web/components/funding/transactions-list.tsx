"use client";

import { Badge } from "@/components/ui/badge";

interface Transaction {
  _id: string;
  type: string;
  amountCents: number;
  currency: string;
  description?: string;
  createdAt: number;
}

interface TransactionsListProps {
  transactions: Transaction[] | undefined;
  isLoading?: boolean;
}

const TRANSACTION_TYPE_LABELS: Record<string, string> = {
  sponsorship_received: "Sponsorship",
  platform_fee: "Platform Fee",
  payout: "Payout",
  downstream_allocation: "Downstream",
  bounty_funded: "Bounty Funded",
  bounty_paid: "Bounty Paid",
};

const TRANSACTION_TYPE_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  sponsorship_received: "default",
  platform_fee: "secondary",
  payout: "outline",
  downstream_allocation: "secondary",
  bounty_funded: "default",
  bounty_paid: "outline",
};

function formatCurrency(cents: number, currency: string): string {
  const amount = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount);
}

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function TransactionsList({
  transactions,
  isLoading,
}: TransactionsListProps) {
  if (isLoading) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        Loading transactions...
      </div>
    );
  }

  if (!transactions || transactions.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        No transactions yet
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((tx) => (
        <div
          key={tx._id}
          className="flex items-center justify-between p-3 rounded-lg border"
        >
          <div className="flex items-center gap-3">
            <Badge variant={TRANSACTION_TYPE_VARIANTS[tx.type] ?? "secondary"}>
              {TRANSACTION_TYPE_LABELS[tx.type] ?? tx.type}
            </Badge>
            <div>
              <p className="text-sm font-medium">
                {tx.description ?? TRANSACTION_TYPE_LABELS[tx.type] ?? tx.type}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDate(tx.createdAt)}
              </p>
            </div>
          </div>
          <div
            className={`text-sm font-medium ${
              tx.type === "payout" || tx.type === "platform_fee"
                ? "text-muted-foreground"
                : "text-green-600"
            }`}
          >
            {tx.type === "payout" || tx.type === "platform_fee" ? "-" : "+"}
            {formatCurrency(tx.amountCents, tx.currency)}
          </div>
        </div>
      ))}
    </div>
  );
}
