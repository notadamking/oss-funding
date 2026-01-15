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
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

interface DownstreamSettingsProps {
  projectId: string;
  projectName: string;
  initialEnabled?: boolean;
  initialPercentage?: number;
}

interface Dependency {
  name: string;
  version: string;
  fundingStatus: "funded" | "underfunded" | "unknown";
  estimatedShare: number;
}

// Mock dependencies - will be fetched from package.json/etc
const MOCK_DEPENDENCIES: Dependency[] = [
  { name: "react", version: "^18.3.0", fundingStatus: "funded", estimatedShare: 15 },
  { name: "next", version: "^16.0.0", fundingStatus: "funded", estimatedShare: 20 },
  { name: "tailwindcss", version: "^4.0.0", fundingStatus: "funded", estimatedShare: 15 },
  { name: "@radix-ui/react-dialog", version: "^1.0.0", fundingStatus: "underfunded", estimatedShare: 10 },
  { name: "convex", version: "^1.17.0", fundingStatus: "funded", estimatedShare: 15 },
  { name: "effect", version: "^3.0.0", fundingStatus: "underfunded", estimatedShare: 10 },
  { name: "zod", version: "^3.23.0", fundingStatus: "underfunded", estimatedShare: 15 },
];

export function DownstreamSettings({
  projectId,
  projectName,
  initialEnabled = false,
  initialPercentage = 10,
}: DownstreamSettingsProps) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [percentage, setPercentage] = useState(initialPercentage);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    // TODO: Save to Convex
    await new Promise((resolve) => setTimeout(resolve, 500));
    setIsSaving(false);
    alert("Settings saved! (Stub)");
  };

  const totalFunding = 1000; // Mock: $1000 in pool
  const downstreamAmount = enabled ? (totalFunding * percentage) / 100 : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Downstream Allocation</CardTitle>
          <CardDescription>
            Automatically share a portion of your funding with your dependencies
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="downstream-toggle">Enable downstream funding</Label>
              <p className="text-sm text-muted-foreground">
                Automatically allocate funds to projects you depend on
              </p>
            </div>
            <Switch
              id="downstream-toggle"
              checked={enabled}
              onCheckedChange={setEnabled}
            />
          </div>

          {enabled && (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Allocation percentage</Label>
                  <span className="text-sm font-medium">{percentage}%</span>
                </div>
                <Slider
                  value={[percentage]}
                  onValueChange={(values) => setPercentage(values[0] ?? percentage)}
                  min={1}
                  max={50}
                  step={1}
                  className="w-full"
                />
                <p className="text-xs text-muted-foreground">
                  You can allocate between 1% and 50% of incoming funds to dependencies
                </p>
              </div>

              <Alert>
                <AlertDescription>
                  Based on your current funding pool of ${totalFunding.toFixed(2)},{" "}
                  <strong>${downstreamAmount.toFixed(2)}</strong> would be distributed
                  to your dependencies.
                </AlertDescription>
              </Alert>
            </>
          )}

          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Settings"}
          </Button>
        </CardContent>
      </Card>

      {enabled && (
        <Card>
          <CardHeader>
            <CardTitle>Allocation Preview</CardTitle>
            <CardDescription>
              How funds would be distributed to your dependencies
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {MOCK_DEPENDENCIES.map((dep) => {
                const share = (downstreamAmount * dep.estimatedShare) / 100;
                return (
                  <div
                    key={dep.name}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="font-medium">{dep.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {dep.version}
                        </p>
                      </div>
                      <Badge
                        variant={
                          dep.fundingStatus === "funded"
                            ? "secondary"
                            : dep.fundingStatus === "underfunded"
                            ? "destructive"
                            : "outline"
                        }
                      >
                        {dep.fundingStatus}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${share.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">
                        {dep.estimatedShare}% of allocation
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Distribution is weighted by dependency importance and funding needs.
              Dependencies marked as &quot;underfunded&quot; receive priority.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
