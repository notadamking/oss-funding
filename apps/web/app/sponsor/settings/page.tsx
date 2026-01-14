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
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/use-auth";

export default function SponsorSettingsPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const [platformFeeOptIn, setPlatformFeeOptIn] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);

  if (isLoading) {
    return (
      <div className="container py-10">
        <div className="text-center text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container max-w-2xl py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            Sponsor Settings
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage your sponsorship preferences
          </p>
        </div>

        <Alert>
          <AlertDescription>
            Please sign in to manage your settings.
          </AlertDescription>
        </Alert>

        <div className="mt-6">
          <Button asChild>
            <Link href="/">Sign In</Link>
          </Button>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    // TODO: Save settings to Convex
    alert("Settings saved! (Convex integration coming soon)");
  };

  return (
    <div className="container max-w-2xl py-10">
      <div className="mb-8">
        <Button variant="ghost" className="-ml-4 mb-4" asChild>
          <Link href="/sponsor/dashboard">← Back to Dashboard</Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Sponsor Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage your sponsorship preferences
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Platform Fee</CardTitle>
            <CardDescription>
              Help sustain the platform by contributing a small coordination fee
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="platform-fee">3% Platform Fee</Label>
                <p className="text-sm text-muted-foreground">
                  Adds 3% to your contributions to support platform development
                </p>
              </div>
              <button
                id="platform-fee"
                role="switch"
                aria-checked={platformFeeOptIn}
                onClick={() => setPlatformFeeOptIn(!platformFeeOptIn)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  platformFeeOptIn ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    platformFeeOptIn ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
            <Alert>
              <AlertDescription>
                The platform fee helps maintain infrastructure, support
                maintainers, and improve the platform for everyone.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>
              Control how you receive updates about your sponsorships
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="email-notifications">Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive emails when projects you sponsor have updates
                </p>
              </div>
              <button
                id="email-notifications"
                role="switch"
                aria-checked={emailNotifications}
                onClick={() => setEmailNotifications(!emailNotifications)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  emailNotifications ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    emailNotifications ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="weekly-digest">Weekly Digest</Label>
                <p className="text-sm text-muted-foreground">
                  Get a weekly summary of activity from projects you support
                </p>
              </div>
              <button
                id="weekly-digest"
                role="switch"
                aria-checked={weeklyDigest}
                onClick={() => setWeeklyDigest(!weeklyDigest)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  weeklyDigest ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    weeklyDigest ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Methods</CardTitle>
            <CardDescription>
              Manage your payment methods for sponsorships
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertDescription>
                Stripe payment integration coming soon. You&apos;ll be able to
                manage your payment methods and set up recurring contributions.
              </AlertDescription>
            </Alert>
            <Button variant="outline" className="mt-4" disabled>
              Add Payment Method
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Danger Zone</CardTitle>
            <CardDescription>
              Irreversible actions for your sponsor account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-destructive/50 rounded-lg">
              <div>
                <p className="font-medium text-destructive">
                  Cancel All Sponsorships
                </p>
                <p className="text-sm text-muted-foreground">
                  Stop all recurring sponsorships immediately
                </p>
              </div>
              <Button variant="destructive" size="sm" disabled>
                Cancel All
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/sponsor/dashboard">Cancel</Link>
          </Button>
          <Button onClick={handleSave}>Save Settings</Button>
        </div>
      </div>
    </div>
  );
}
