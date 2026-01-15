"use client";

import { useState } from "react";
import Link from "next/link";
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

interface Project {
  id: string;
  owner: string;
  repo: string;
  status: "claimed" | "unclaimed" | "suspended";
  planType: "free" | "paid";
  totalFunding: number;
  sponsorCount: number;
  createdAt: number;
}

// Mock projects
const MOCK_PROJECTS: Project[] = [
  {
    id: "1",
    owner: "facebook",
    repo: "react",
    status: "claimed",
    planType: "paid",
    totalFunding: 125000,
    sponsorCount: 89,
    createdAt: Date.now() - 90 * 24 * 60 * 60 * 1000,
  },
  {
    id: "2",
    owner: "vercel",
    repo: "next.js",
    status: "claimed",
    planType: "paid",
    totalFunding: 98500,
    sponsorCount: 67,
    createdAt: Date.now() - 60 * 24 * 60 * 60 * 1000,
  },
  {
    id: "3",
    owner: "tailwindlabs",
    repo: "tailwindcss",
    status: "claimed",
    planType: "free",
    totalFunding: 45000,
    sponsorCount: 34,
    createdAt: Date.now() - 45 * 24 * 60 * 60 * 1000,
  },
  {
    id: "4",
    owner: "effect-ts",
    repo: "effect",
    status: "unclaimed",
    planType: "free",
    totalFunding: 0,
    sponsorCount: 0,
    createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
  },
  {
    id: "5",
    owner: "shadcn",
    repo: "ui",
    status: "suspended",
    planType: "free",
    totalFunding: 12000,
    sponsorCount: 15,
    createdAt: Date.now() - 20 * 24 * 60 * 60 * 1000,
  },
];

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(cents / 100);
}

export default function AdminProjectsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredProjects = MOCK_PROJECTS.filter((project) => {
    const matchesSearch =
      project.owner.toLowerCase().includes(search.toLowerCase()) ||
      project.repo.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSuspend = (projectId: string) => {
    alert(`Suspend project ${projectId} (Stub)`);
  };

  const handleReactivate = (projectId: string) => {
    alert(`Reactivate project ${projectId} (Stub)`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
        <p className="text-muted-foreground mt-2">
          Manage all projects on the platform
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Projects</CardTitle>
              <CardDescription>
                {filteredProjects.length} of {MOCK_PROJECTS.length} projects
              </CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <Input
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-64"
              />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="claimed">Claimed</SelectItem>
                  <SelectItem value="unclaimed">Unclaimed</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Total Funding</TableHead>
                <TableHead>Sponsors</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProjects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell>
                    <Link
                      href={`/projects/${project.owner}/${project.repo}`}
                      className="font-medium hover:underline"
                    >
                      {project.owner}/{project.repo}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        project.status === "claimed"
                          ? "default"
                          : project.status === "suspended"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {project.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{project.planType}</Badge>
                  </TableCell>
                  <TableCell>{formatCurrency(project.totalFunding)}</TableCell>
                  <TableCell>{project.sponsorCount}</TableCell>
                  <TableCell>
                    {new Date(project.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link
                          href={`/projects/${project.owner}/${project.repo}`}
                        >
                          View
                        </Link>
                      </Button>
                      {project.status === "suspended" ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReactivate(project.id)}
                        >
                          Reactivate
                        </Button>
                      ) : (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleSuspend(project.id)}
                        >
                          Suspend
                        </Button>
                      )}
                    </div>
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
