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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Transaction {
  id: string;
  type: "sponsorship" | "bounty_payout" | "payout" | "refund";
  amount: number;
  from: string;
  to: string;
  project: string;
  status: "completed" | "pending" | "failed" | "holding";
  createdAt: number;
}

// Mock transactions
const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: "txn_1",
    type: "sponsorship",
    amount: 10000,
    from: "jane@company.com",
    to: "facebook/react",
    project: "facebook/react",
    status: "completed",
    createdAt: Date.now() - 2 * 60 * 60 * 1000,
  },
  {
    id: "txn_2",
    type: "bounty_payout",
    amount: 25000,
    from: "vercel/next.js",
    to: "contributor@email.com",
    project: "vercel/next.js",
    status: "holding",
    createdAt: Date.now() - 4 * 60 * 60 * 1000,
  },
  {
    id: "txn_3",
    type: "payout",
    amount: 150000,
    from: "platform",
    to: "dan@react.dev",
    project: "facebook/react",
    status: "completed",
    createdAt: Date.now() - 24 * 60 * 60 * 1000,
  },
  {
    id: "txn_4",
    type: "sponsorship",
    amount: 5000,
    from: "sponsor@corp.com",
    to: "tailwindlabs/tailwindcss",
    project: "tailwindlabs/tailwindcss",
    status: "pending",
    createdAt: Date.now() - 1 * 60 * 60 * 1000,
  },
  {
    id: "txn_5",
    type: "refund",
    amount: 2500,
    from: "platform",
    to: "customer@email.com",
    project: "shadcn/ui",
    status: "completed",
    createdAt: Date.now() - 48 * 60 * 60 * 1000,
  },
];

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function AdminTransactionsPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredTransactions = MOCK_TRANSACTIONS.filter((txn) => {
    const matchesSearch =
      txn.from.toLowerCase().includes(search.toLowerCase()) ||
      txn.to.toLowerCase().includes(search.toLowerCase()) ||
      txn.project.toLowerCase().includes(search.toLowerCase()) ||
      txn.id.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "all" || txn.type === typeFilter;
    const matchesStatus = statusFilter === "all" || txn.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const totalVolume = MOCK_TRANSACTIONS.filter(
    (t) => t.status === "completed"
  ).reduce((sum, t) => sum + t.amount, 0);

  const pendingAmount = MOCK_TRANSACTIONS.filter(
    (t) => t.status === "pending" || t.status === "holding"
  ).reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
        <p className="text-muted-foreground mt-2">
          View and manage all platform transactions
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Volume
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totalVolume)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending/Holding
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(pendingAmount)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{MOCK_TRANSACTIONS.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Success Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {(
                (MOCK_TRANSACTIONS.filter((t) => t.status === "completed")
                  .length /
                  MOCK_TRANSACTIONS.length) *
                100
              ).toFixed(1)}
              %
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Transactions</CardTitle>
              <CardDescription>
                {filteredTransactions.length} of {MOCK_TRANSACTIONS.length}{" "}
                transactions
              </CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <Input
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-48"
              />
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="sponsorship">Sponsorship</SelectItem>
                  <SelectItem value="bounty_payout">Bounty</SelectItem>
                  <SelectItem value="payout">Payout</SelectItem>
                  <SelectItem value="refund">Refund</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="holding">Holding</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">Export</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((txn) => (
                <TableRow key={txn.id}>
                  <TableCell className="font-mono text-xs">{txn.id}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {txn.type.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell
                    className={
                      txn.type === "refund" ? "text-red-600" : "text-green-600"
                    }
                  >
                    {txn.type === "refund" ? "-" : "+"}
                    {formatCurrency(txn.amount)}
                  </TableCell>
                  <TableCell className="text-sm">{txn.from}</TableCell>
                  <TableCell className="text-sm">{txn.to}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        txn.status === "completed"
                          ? "default"
                          : txn.status === "failed"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {txn.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatTimeAgo(txn.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
