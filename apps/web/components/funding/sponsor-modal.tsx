"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { createSubscription } from "@/lib/stripe";

interface SponsorModalProps {
  projectName: string;
  projectId: string;
  trigger?: React.ReactNode;
}

type SponsorType = "one_time" | "recurring";

const PRESET_AMOUNTS = [5, 10, 25, 50, 100];
const RECURRING_AMOUNTS = [5, 10, 25, 50, 100];

export function SponsorModal({
  projectName,
  projectId,
  trigger,
}: SponsorModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [sponsorType, setSponsorType] = useState<SponsorType>("one_time");
  const [selectedAmount, setSelectedAmount] = useState<number | null>(25);
  const [customAmount, setCustomAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const finalAmount = customAmount ? parseFloat(customAmount) : selectedAmount;
  const isValidAmount = finalAmount && finalAmount >= 1;

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (value: string) => {
    setCustomAmount(value);
    setSelectedAmount(null);
  };

  const handleSubmit = async () => {
    if (!isValidAmount || !finalAmount) return;

    setIsProcessing(true);

    try {
      if (sponsorType === "recurring") {
        // Create recurring subscription via Stripe stub
        const result = await createSubscription({
          projectId,
          sponsorId: "current-user", // TODO: Get from auth context
          amountCents: Math.round(finalAmount * 100),
          currency: "usd",
        });

        if (result.success) {
          alert(
            `Monthly sponsorship created!\n\nSubscription ID: ${result.subscriptionId}\n\nYou are now sponsoring ${projectName} with $${finalAmount.toFixed(2)}/month`
          );
        } else {
          alert(`Error: ${result.error ?? "Failed to create subscription"}`);
        }
      } else {
        // TODO: Integrate with Stripe Checkout for one-time payment
        await new Promise((resolve) => setTimeout(resolve, 1000));
        alert(
          `Stripe checkout integration coming soon!\n\nYou would be sponsoring ${projectName} with $${finalAmount.toFixed(2)}`
        );
      }

      setIsOpen(false);
    } catch (error) {
      console.error("Sponsorship error:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const platformFee = finalAmount ? finalAmount * 0.03 : 0;
  const projectReceives = finalAmount ? finalAmount - platformFee : 0;

  const amounts = sponsorType === "recurring" ? RECURRING_AMOUNTS : PRESET_AMOUNTS;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger ?? <Button>Sponsor This Project</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Sponsor {projectName}</DialogTitle>
          <DialogDescription>
            Support this open source project with your contribution
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>Sponsorship Type</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSponsorType("one_time")}
                className={`relative flex flex-col items-start p-3 rounded-lg border-2 transition-colors ${
                  sponsorType === "one_time"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-muted-foreground/50"
                }`}
              >
                <span className="font-medium">One-time</span>
                <span className={`text-xs ${sponsorType === "one_time" ? "opacity-80" : "text-muted-foreground"}`}>
                  Single contribution
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSponsorType("recurring")}
                className={`relative flex flex-col items-start p-3 rounded-lg border-2 transition-colors ${
                  sponsorType === "recurring"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-muted-foreground/50"
                }`}
              >
                <Badge
                  variant="secondary"
                  className="absolute -top-2 right-2 text-[10px] px-1.5 py-0"
                >
                  Popular
                </Badge>
                <span className="font-medium">Monthly</span>
                <span className={`text-xs ${sponsorType === "recurring" ? "opacity-80" : "text-muted-foreground"}`}>
                  Recurring support
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <Label>
              Select an amount
              {sponsorType === "recurring" && (
                <span className="text-muted-foreground font-normal ml-1">/month</span>
              )}
            </Label>
            <div className="grid grid-cols-5 gap-2">
              {amounts.map((amount) => (
                <Button
                  key={amount}
                  variant={selectedAmount === amount ? "default" : "outline"}
                  className="h-10"
                  onClick={() => handleAmountSelect(amount)}
                >
                  ${amount}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="custom-amount">Or enter a custom amount</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <Input
                id="custom-amount"
                type="number"
                min="1"
                step="0.01"
                placeholder="Enter amount"
                className={`pl-7 ${sponsorType === "recurring" ? "pr-16" : ""}`}
                value={customAmount}
                onChange={(e) => handleCustomAmountChange(e.target.value)}
              />
              {sponsorType === "recurring" && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  /month
                </span>
              )}
            </div>
          </div>

          {isValidAmount && (
            <div className="rounded-lg border p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Your contribution</span>
                <span className="font-medium">${finalAmount?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Platform fee (3%)</span>
                <span className="text-muted-foreground">-${platformFee.toFixed(2)}</span>
              </div>
              <div className="border-t pt-2.5 flex justify-between font-medium">
                <span>Project receives</span>
                <span>${projectReceives.toFixed(2)}</span>
              </div>
              {sponsorType === "recurring" && (
                <div className="border-t pt-2.5 flex justify-between text-muted-foreground text-xs">
                  <span>Billed monthly</span>
                  <span>${(finalAmount! * 12).toFixed(2)}/year</span>
                </div>
              )}
            </div>
          )}

          <Alert>
            <AlertDescription>
              {sponsorType === "recurring" ? (
                <>
                  Your card will be charged monthly. You can cancel anytime from
                  your sponsor dashboard. First payment enters a 7-day holding
                  period.
                </>
              ) : (
                <>
                  After payment, funds enter a 7-day holding period before
                  becoming available to maintainers.
                </>
              )}
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!isValidAmount || isProcessing}
          >
            {isProcessing
              ? "Processing..."
              : sponsorType === "recurring"
              ? `Subscribe $${finalAmount?.toFixed(2) ?? "0.00"}/mo`
              : `Sponsor $${finalAmount?.toFixed(2) ?? "0.00"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
