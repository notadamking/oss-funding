"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface DependencyNode {
  name: string;
  version: string;
  fundingUrl?: string;
  fundingStatus: "funded" | "underfunded" | "unknown";
  depth: number;
  children?: DependencyNode[];
}

interface DependencyTreeProps {
  projectId: string;
  onRefresh?: () => void;
}

// Mock dependency tree - will be fetched from package.json analysis
const MOCK_TREE: DependencyNode[] = [
  {
    name: "react",
    version: "18.3.1",
    fundingStatus: "funded",
    depth: 0,
    children: [
      { name: "loose-envify", version: "1.4.0", fundingStatus: "unknown", depth: 1 },
    ],
  },
  {
    name: "next",
    version: "16.1.0",
    fundingStatus: "funded",
    fundingUrl: "https://opencollective.com/nextjs",
    depth: 0,
    children: [
      { name: "@next/env", version: "16.1.0", fundingStatus: "funded", depth: 1 },
      { name: "styled-jsx", version: "5.1.6", fundingStatus: "underfunded", depth: 1 },
    ],
  },
  {
    name: "tailwindcss",
    version: "4.0.0",
    fundingStatus: "funded",
    fundingUrl: "https://github.com/sponsors/tailwindlabs",
    depth: 0,
  },
  {
    name: "convex",
    version: "1.17.4",
    fundingStatus: "funded",
    depth: 0,
  },
  {
    name: "effect",
    version: "3.12.7",
    fundingStatus: "underfunded",
    fundingUrl: "https://github.com/sponsors/effect-ts",
    depth: 0,
  },
  {
    name: "zod",
    version: "3.24.2",
    fundingStatus: "underfunded",
    depth: 0,
  },
];

function DependencyItem({
  node,
  expanded,
  onToggle,
}: {
  node: DependencyNode;
  expanded: boolean;
  onToggle: () => void;
}) {
  const hasChildren = node.children && node.children.length > 0;
  const indent = node.depth * 24;

  return (
    <div>
      <div
        className="flex items-center justify-between p-2 rounded hover:bg-muted/50 transition-colors"
        style={{ paddingLeft: `${8 + indent}px` }}
      >
        <div className="flex items-center gap-2">
          {hasChildren && (
            <button
              onClick={onToggle}
              className="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-foreground"
            >
              {expanded ? "▼" : "▶"}
            </button>
          )}
          {!hasChildren && <span className="w-5" />}
          <span className="font-mono text-sm">{node.name}</span>
          <span className="text-xs text-muted-foreground">@{node.version}</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={
              node.fundingStatus === "funded"
                ? "secondary"
                : node.fundingStatus === "underfunded"
                ? "destructive"
                : "outline"
            }
            className="text-xs"
          >
            {node.fundingStatus}
          </Badge>
          {node.fundingUrl && (
            <a
              href={node.fundingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline"
            >
              Fund
            </a>
          )}
        </div>
      </div>
      {hasChildren && expanded && (
        <div>
          {node.children!.map((child) => (
            <DependencyItem
              key={`${child.name}-${child.depth}`}
              node={child}
              expanded={false}
              onToggle={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function DependencyTree({ projectId, onRefresh }: DependencyTreeProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);

  const toggleExpand = (name: string) => {
    const newExpanded = new Set(expanded);
    if (newExpanded.has(name)) {
      newExpanded.delete(name);
    } else {
      newExpanded.add(name);
    }
    setExpanded(newExpanded);
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    // TODO: Fetch from GitHub API
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsLoading(false);
    onRefresh?.();
  };

  const stats = {
    total: MOCK_TREE.length,
    funded: MOCK_TREE.filter((d) => d.fundingStatus === "funded").length,
    underfunded: MOCK_TREE.filter((d) => d.fundingStatus === "underfunded").length,
    unknown: MOCK_TREE.filter((d) => d.fundingStatus === "unknown").length,
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Dependency Tree</CardTitle>
            <CardDescription>
              Direct dependencies and their funding status
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isLoading}>
            {isLoading ? "Scanning..." : "Refresh"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 mb-4 text-sm">
          <div>
            <span className="text-muted-foreground">Total:</span>{" "}
            <span className="font-medium">{stats.total}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Funded:</span>{" "}
            <span className="font-medium text-green-600">{stats.funded}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Underfunded:</span>{" "}
            <span className="font-medium text-red-600">{stats.underfunded}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Unknown:</span>{" "}
            <span className="font-medium">{stats.unknown}</span>
          </div>
        </div>

        <div className="border rounded-lg divide-y">
          {MOCK_TREE.map((node) => (
            <DependencyItem
              key={node.name}
              node={node}
              expanded={expanded.has(node.name)}
              onToggle={() => toggleExpand(node.name)}
            />
          ))}
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          Funding status is determined by checking package.json funding fields,
          GitHub sponsors, and Open Collective profiles.
        </p>
      </CardContent>
    </Card>
  );
}
