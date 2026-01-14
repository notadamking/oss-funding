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

interface SponsorModalProps {
  projectName: string;
  projectId: string;
  trigger?: React.ReactNode;
}

const PRESET_AMOUNTS = [5, 10, 25, 50, 100];

export function SponsorModal({
  projectName,
  projectId,
  trigger,
}: SponsorModalProps) {
  const [isOpen, setIsOpen] = useState(false);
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
    if (!isValidAmount) return;

    setIsProcessing(true);

    // TODO: Integrate with Stripe Checkout
    // For now, show a stub message
    await new Promise((resolve) => setTimeout(resolve, 1000));

    alert(
      `Stripe checkout integration coming soon!\n\nYou would be sponsoring ${projectName} with $${finalAmount?.toFixed(2)}`
    );

    setIsProcessing(false);
    setIsOpen(false);
  };

  const platformFee = finalAmount ? finalAmount * 0.03 : 0;
  const projectReceives = finalAmount ? finalAmount - platformFee : 0;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger ?? <Button>Sponsor This Project</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Sponsor {projectName}</DialogTitle>
          <DialogDescription>
            Support this open source project with a one-time contribution
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>Select an amount</Label>
            <div className="grid grid-cols-5 gap-2">
              {PRESET_AMOUNTS.map((amount) => (
                <Button
                  key={amount}
                  variant={selectedAmount === amount ? "default" : "outline"}
                  size="sm"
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
                placeholder="0.00"
                className="pl-7"
                value={customAmount}
                onChange={(e) => handleCustomAmountChange(e.target.value)}
              />
            </div>
          </div>

          {isValidAmount && (
            <div className="rounded-lg border p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Your contribution</span>
                <span>${finalAmount?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Platform fee (3%)
                </span>
                <span>-${platformFee.toFixed(2)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-medium">
                <span>Project receives</span>
                <span>${projectReceives.toFixed(2)}</span>
              </div>
            </div>
          )}

          <Alert>
            <AlertDescription>
              After payment, funds enter a 7-day holding period before becoming
              available to maintainers.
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
              : `Sponsor $${finalAmount?.toFixed(2) ?? "0.00"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
