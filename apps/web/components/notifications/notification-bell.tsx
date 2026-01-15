"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";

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
    description: "jane@company.com sponsored $50/month",
    read: false,
    href: "/sponsor/dashboard",
    createdAt: Date.now() - 30 * 60 * 1000,
  },
  {
    id: "2",
    type: "bounty",
    title: "Bounty Claimed",
    description: "Issue #234 bounty was claimed by contributor",
    read: false,
    href: "/projects/my",
    createdAt: Date.now() - 2 * 60 * 60 * 1000,
  },
  {
    id: "3",
    type: "governance",
    title: "New Vote Started",
    description: "Vote on WebSocket support priority",
    read: true,
    href: "/projects/facebook/react",
    createdAt: Date.now() - 12 * 60 * 60 * 1000,
  },
  {
    id: "4",
    type: "payout",
    title: "Payout Processed",
    description: "$250.00 has been deposited to your account",
    read: true,
    createdAt: Date.now() - 24 * 60 * 60 * 1000,
  },
  {
    id: "5",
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

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function getTypeIcon(type: Notification["type"]): string {
  switch (type) {
    case "sponsorship":
      return "$";
    case "bounty":
      return "B";
    case "governance":
      return "V";
    case "payout":
      return "P";
    case "system":
      return "!";
    default:
      return "?";
  }
}

export function NotificationBell() {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <span className="text-lg">Bell</span>
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
              Mark all read
            </Button>
          )}
        </div>
        <ScrollArea className="h-80">
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              No notifications
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-muted/50 transition-colors ${
                    !notification.read ? "bg-muted/30" : ""
                  }`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                        notification.type === "sponsorship"
                          ? "bg-green-100 text-green-700"
                          : notification.type === "bounty"
                          ? "bg-blue-100 text-blue-700"
                          : notification.type === "governance"
                          ? "bg-purple-100 text-purple-700"
                          : notification.type === "payout"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {getTypeIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm">
                          {notification.title}
                        </p>
                        {!notification.read && (
                          <div className="w-2 h-2 rounded-full bg-primary" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {notification.description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatTimeAgo(notification.createdAt)}
                      </p>
                    </div>
                  </div>
                  {notification.href && (
                    <Link
                      href={notification.href}
                      className="block mt-2 text-xs text-primary hover:underline"
                      onClick={() => setIsOpen(false)}
                    >
                      View details
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <div className="p-2 border-t">
          <Button variant="ghost" size="sm" className="w-full" asChild>
            <Link href="/notifications">View all notifications</Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
