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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function AdminSettingsPage() {
  const [platformFee, setPlatformFee] = useState("3");
  const [holdingPeriod, setHoldingPeriod] = useState("7");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    // TODO: Save to Convex
    await new Promise((resolve) => setTimeout(resolve, 500));
    setIsSaving(false);
    alert("Settings saved! (Stub)");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Configure platform-wide settings
        </p>
      </div>

      {maintenanceMode && (
        <Alert variant="destructive">
          <AlertDescription>
            Maintenance mode is enabled. Users cannot make transactions.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Platform Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Configuration</CardTitle>
            <CardDescription>Core platform settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="platform-fee">Platform Fee (%)</Label>
              <Input
                id="platform-fee"
                type="number"
                min="0"
                max="10"
                step="0.5"
                value={platformFee}
                onChange={(e) => setPlatformFee(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Percentage taken from each transaction (default: 3%)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="holding-period">Holding Period (days)</Label>
              <Input
                id="holding-period"
                type="number"
                min="1"
                max="30"
                value={holdingPeriod}
                onChange={(e) => setHoldingPeriod(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Days before funds are released to maintainers (default: 7)
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Maintenance Mode</Label>
                <p className="text-xs text-muted-foreground">
                  Disable all transactions temporarily
                </p>
              </div>
              <Switch
                checked={maintenanceMode}
                onCheckedChange={setMaintenanceMode}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Email and alert settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email Notifications</Label>
                <p className="text-xs text-muted-foreground">
                  Send transaction emails to users
                </p>
              </div>
              <Switch
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-email">Admin Alert Email</Label>
              <Input
                id="admin-email"
                type="email"
                placeholder="admin@ossfunding.dev"
              />
              <p className="text-xs text-muted-foreground">
                Receive alerts for important platform events
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="support-email">Support Email</Label>
              <Input
                id="support-email"
                type="email"
                placeholder="support@ossfunding.dev"
              />
              <p className="text-xs text-muted-foreground">
                Reply-to address for user emails
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Stripe Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Configuration</CardTitle>
            <CardDescription>Stripe and payment settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="stripe-key">Stripe Secret Key</Label>
              <Input
                id="stripe-key"
                type="password"
                placeholder="sk_live_..."
              />
              <p className="text-xs text-muted-foreground">
                Your Stripe secret key for payments
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stripe-webhook">Webhook Secret</Label>
              <Input
                id="stripe-webhook"
                type="password"
                placeholder="whsec_..."
              />
              <p className="text-xs text-muted-foreground">
                Stripe webhook signing secret
              </p>
            </div>

            <div className="pt-2">
              <Button variant="outline" size="sm">
                Test Connection
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* GitHub Settings */}
        <Card>
          <CardHeader>
            <CardTitle>GitHub Integration</CardTitle>
            <CardDescription>GitHub API configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="github-app-id">GitHub App ID</Label>
              <Input id="github-app-id" placeholder="123456" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="github-client-id">Client ID</Label>
              <Input id="github-client-id" placeholder="Iv1.abc123..." />
            </div>

            <div className="space-y-2">
              <Label htmlFor="github-secret">Client Secret</Label>
              <Input
                id="github-secret"
                type="password"
                placeholder="••••••••••••"
              />
            </div>

            <div className="pt-2">
              <Button variant="outline" size="sm">
                Test Connection
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-4">
        <Button variant="outline">Cancel</Button>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}
