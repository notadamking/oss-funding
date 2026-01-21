"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink } from "lucide-react";

interface DependencyNode {
  name: string;
  version: string;
  description?: string;
  fundingUrl?: string;
  fundingStatus: "funded" | "underfunded" | "unknown";
  repositoryOwner?: string;
  repositoryName?: string;
  isOnPlatform?: boolean;
  depth: number;
  children?: DependencyNode[];
}

interface DependencyTreeProps {
  projectId: string;
  repoOwner: string;
  repoName: string;
  onRefresh?: () => void;
}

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
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {hasChildren && (
            <button
              onClick={onToggle}
              className="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0"
            >
              {expanded ? "▼" : "▶"}
            </button>
          )}
          {!hasChildren && <span className="w-5 shrink-0" />}
          <span className="font-mono text-sm">{node.name}</span>
          <span className="text-xs text-muted-foreground shrink-0">@{node.version}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {node.isOnPlatform && (
            <Badge variant="default" className="text-xs bg-emerald-500">
              On Platform
            </Badge>
          )}
          {!node.isOnPlatform && (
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
          )}
          {node.isOnPlatform && node.repositoryOwner && node.repositoryName && (
            <Link
              href={`/projects/${node.repositoryOwner}/${node.repositoryName}`}
              className="text-xs text-primary hover:underline"
            >
              View
            </Link>
          )}
          {!node.isOnPlatform && node.repositoryOwner && node.repositoryName && (
            <a
              href={`https://github.com/${node.repositoryOwner}/${node.repositoryName}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground hover:text-primary"
            >
              <ExternalLink className="h-3 w-3" />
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

export function DependencyTree({ projectId, repoOwner, repoName, onRefresh }: DependencyTreeProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [dependencies, setDependencies] = useState<DependencyNode[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  const toggleExpand = (name: string) => {
    const newExpanded = new Set(expanded);
    if (newExpanded.has(name)) {
      newExpanded.delete(name);
    } else {
      newExpanded.add(name);
    }
    setExpanded(newExpanded);
  };

  const fetchDependencies = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/dependencies/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repoUrl: `${repoOwner}/${repoName}`,
          includeDevDependencies: false,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch dependencies");
      }

      // Convert to DependencyNode format
      const nodes: DependencyNode[] = data.dependencies.map((dep: {
        name: string;
        version: string;
        description?: string;
        repositoryOwner?: string;
        repositoryName?: string;
        fundingStatus?: string;
      }) => ({
        name: dep.name,
        version: dep.version,
        description: dep.description,
        repositoryOwner: dep.repositoryOwner,
        repositoryName: dep.repositoryName,
        fundingStatus: dep.fundingStatus === "claimed" ? "funded" : "unknown",
        isOnPlatform: dep.fundingStatus === "claimed",
        depth: 0,
      }));

      setDependencies(nodes);
      setHasLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch dependencies");
    } finally {
      setIsLoading(false);
      onRefresh?.();
    }
  }, [repoOwner, repoName, onRefresh]);

  // Load dependencies on mount
  useEffect(() => {
    if (!hasLoaded) {
      fetchDependencies();
    }
  }, [fetchDependencies, hasLoaded]);

  const stats = {
    total: dependencies.length,
    onPlatform: dependencies.filter((d) => d.isOnPlatform).length,
    funded: dependencies.filter((d) => d.fundingStatus === "funded").length,
    unknown: dependencies.filter((d) => d.fundingStatus === "unknown").length,
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Dependency Tree</CardTitle>
            <CardDescription>
              Direct dependencies from package.json
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={fetchDependencies} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Scanning...
              </>
            ) : (
              "Refresh"
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="text-sm text-destructive mb-4">
            {error}
          </div>
        )}

        {!error && dependencies.length > 0 && (
          <>
            <div className="flex gap-4 mb-4 text-sm flex-wrap">
              <div>
                <span className="text-muted-foreground">Total:</span>{" "}
                <span className="font-medium">{stats.total}</span>
              </div>
              <div>
                <span className="text-muted-foreground">On Platform:</span>{" "}
                <span className="font-medium text-emerald-600">{stats.onPlatform}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Unknown:</span>{" "}
                <span className="font-medium">{stats.unknown}</span>
              </div>
            </div>

            <div className="border rounded-lg divide-y max-h-96 overflow-y-auto">
              {dependencies.map((node) => (
                <DependencyItem
                  key={node.name}
                  node={node}
                  expanded={expanded.has(node.name)}
                  onToggle={() => toggleExpand(node.name)}
                />
              ))}
            </div>
          </>
        )}

        {!error && dependencies.length === 0 && !isLoading && hasLoaded && (
          <div className="text-center py-8 text-muted-foreground">
            No dependencies found in package.json
          </div>
        )}

        {isLoading && !hasLoaded && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}

        <p className="text-xs text-muted-foreground mt-4">
          Dependencies are fetched from the repository&apos;s package.json file.
          &quot;On Platform&quot; indicates projects that have claimed their profile.
        </p>
      </CardContent>
    </Card>
  );
}
