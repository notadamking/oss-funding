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

interface NotificationPreference {
  key: string;
  label: string;
  description: string;
  email: boolean;
  inApp: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreference[] = [
  {
    key: "sponsorship_received",
    label: "Sponsorship Received",
    description: "When someone sponsors your project",
    email: true,
    inApp: true,
  },
  {
    key: "bounty_claimed",
    label: "Bounty Claimed",
    description: "When a contributor claims a bounty",
    email: true,
    inApp: true,
  },
  {
    key: "bounty_submitted",
    label: "Bounty Submission",
    description: "When work is submitted for a bounty",
    email: true,
    inApp: true,
  },
  {
    key: "governance_vote",
    label: "Governance Votes",
    description: "When a new vote starts on your projects",
    email: false,
    inApp: true,
  },
  {
    key: "payout_processed",
    label: "Payout Processed",
    description: "When funds are deposited to your account",
    email: true,
    inApp: true,
  },
  {
    key: "weekly_summary",
    label: "Weekly Summary",
    description: "Weekly digest of your project activity",
    email: true,
    inApp: false,
  },
  {
    key: "marketing",
    label: "Product Updates",
    description: "New features and platform announcements",
    email: false,
    inApp: true,
  },
];

export function NotificationPreferences() {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [isSaving, setIsSaving] = useState(false);

  const updatePreference = (
    key: string,
    field: "email" | "inApp",
    value: boolean
  ) => {
    setPreferences((prev) =>
      prev.map((p) => (p.key === key ? { ...p, [field]: value } : p))
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    // TODO: Save to Convex
    await new Promise((resolve) => setTimeout(resolve, 500));
    setIsSaving(false);
    alert("Preferences saved! (Stub)");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification Preferences</CardTitle>
        <CardDescription>
          Choose how you want to be notified about activity
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-[1fr,80px,80px] gap-4 items-center text-sm font-medium text-muted-foreground">
          <div>Notification</div>
          <div className="text-center">Email</div>
          <div className="text-center">In-App</div>
        </div>

        <div className="space-y-4">
          {preferences.map((pref) => (
            <div
              key={pref.key}
              className="grid grid-cols-[1fr,80px,80px] gap-4 items-center py-2 border-b last:border-0"
            >
              <div>
                <Label className="font-medium">{pref.label}</Label>
                <p className="text-xs text-muted-foreground">
                  {pref.description}
                </p>
              </div>
              <div className="flex justify-center">
                <Switch
                  checked={pref.email}
                  onCheckedChange={(value) =>
                    updatePreference(pref.key, "email", value)
                  }
                />
              </div>
              <div className="flex justify-center">
                <Switch
                  checked={pref.inApp}
                  onCheckedChange={(value) =>
                    updatePreference(pref.key, "inApp", value)
                  }
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Preferences"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
