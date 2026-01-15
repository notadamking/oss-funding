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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/use-auth";
import { NotificationPreferences } from "@/components/notifications";

interface Notification {
  id: string;
  type: "sponsorship" | "bounty" | "governance" | "payout" | "system";
  title: string;
  description: string;
  read: boolean;
  href?: string;
  createdAt: number;
}

// Mock notifications
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    type: "sponsorship",
    title: "New Sponsor!",
    description: "jane@company.com sponsored your project with $50/month",
    read: false,
    href: "/sponsor/dashboard",
    createdAt: Date.now() - 30 * 60 * 1000,
  },
  {
    id: "2",
    type: "bounty",
    title: "Bounty Claimed",
    description: "Issue #234 bounty was claimed by @contributor",
    read: false,
    href: "/projects/my",
    createdAt: Date.now() - 2 * 60 * 60 * 1000,
  },
  {
    id: "3",
    type: "governance",
    title: "New Vote Started",
    description: "Vote on WebSocket support priority in facebook/react",
    read: true,
    href: "/projects/facebook/react",
    createdAt: Date.now() - 12 * 60 * 60 * 1000,
  },
  {
    id: "4",
    type: "payout",
    title: "Payout Processed",
    description: "$250.00 has been deposited to your connected account",
    read: true,
    createdAt: Date.now() - 24 * 60 * 60 * 1000,
  },
  {
    id: "5",
    type: "bounty",
    title: "Bounty Work Submitted",
    description: "A contributor submitted work for issue #189",
    read: true,
    href: "/projects/my",
    createdAt: Date.now() - 36 * 60 * 60 * 1000,
  },
  {
    id: "6",
    type: "sponsorship",
    title: "Sponsorship Milestone",
    description: "You've received $1,000 in total sponsorships!",
    read: true,
    createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
  },
  {
    id: "7",
    type: "system",
    title: "Welcome to OSS Funding!",
    description: "Get started by claiming your first project",
    read: true,
    href: "/projects/claim",
    createdAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
  },
];

function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;
  if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
  return `${days} day${days !== 1 ? "s" : ""} ago`;
}

function getTypeBadge(type: Notification["type"]) {
  const variants: Record<
    Notification["type"],
    { variant: "default" | "secondary" | "outline"; label: string }
  > = {
    sponsorship: { variant: "default", label: "Sponsorship" },
    bounty: { variant: "secondary", label: "Bounty" },
    governance: { variant: "outline", label: "Governance" },
    payout: { variant: "default", label: "Payout" },
    system: { variant: "outline", label: "System" },
  };
  return variants[type];
}

export default function NotificationsPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [activeTab, setActiveTab] = useState("all");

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
        <Alert>
          <AlertDescription>
            Please sign in to view your notifications.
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

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const filteredNotifications =
    activeTab === "unread"
      ? notifications.filter((n) => !n.read)
      : notifications;

  return (
    <div className="container max-w-4xl py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground mt-2">
            Stay updated on your projects and sponsorships
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllAsRead}>
            Mark all as read
          </Button>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="all">
            All
            <Badge variant="secondary" className="ml-2">
              {notifications.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="unread">
            Unread
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <NotificationList
            notifications={filteredNotifications}
            onMarkRead={markAsRead}
            onDelete={deleteNotification}
          />
        </TabsContent>

        <TabsContent value="unread" className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No unread notifications
              </CardContent>
            </Card>
          ) : (
            <NotificationList
              notifications={filteredNotifications}
              onMarkRead={markAsRead}
              onDelete={deleteNotification}
            />
          )}
        </TabsContent>

        <TabsContent value="settings">
          <NotificationPreferences />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function NotificationList({
  notifications,
  onMarkRead,
  onDelete,
}: {
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="space-y-3">
      {notifications.map((notification) => {
        const badge = getTypeBadge(notification.type);
        return (
          <Card
            key={notification.id}
            className={!notification.read ? "border-primary/50" : ""}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    {!notification.read && (
                      <span className="w-2 h-2 rounded-full bg-primary" />
                    )}
                  </div>
                  <h3 className="font-medium">{notification.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {notification.description}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {formatTimeAgo(notification.createdAt)}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  {notification.href && (
                    <Button variant="outline" size="sm" asChild>
                      <Link href={notification.href}>View</Link>
                    </Button>
                  )}
                  {!notification.read && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onMarkRead(notification.id)}
                    >
                      Mark read
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(notification.id)}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
