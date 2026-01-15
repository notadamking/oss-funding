"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Coins, Star } from "lucide-react";

interface TierCardProps {
  tier: {
    _id: string;
    name: string;
    monthlyCostCents: number;
    attentionTokens: number;
    expectations: string[];
    isDefault: boolean;
  };
  isCurrentTier?: boolean;
  onSelect?: () => void;
  showSelectButton?: boolean;
  isOwnerView?: boolean;
  onEdit?: () => void;
}

export function TierCard({
  tier,
  isCurrentTier = false,
  onSelect,
  showSelectButton = true,
  isOwnerView = false,
  onEdit,
}: TierCardProps) {
  const priceDisplay = (tier.monthlyCostCents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  });

  return (
    <Card className={`relative ${isCurrentTier ? "border-primary ring-2 ring-primary/20" : ""}`}>
      {isCurrentTier && (
        <Badge className="absolute -top-2 left-1/2 -translate-x-1/2" variant="default">
          Current Tier
        </Badge>
      )}
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{tier.name}</CardTitle>
          {tier.isDefault && (
            <Badge variant="outline" className="text-xs">
              Default
            </Badge>
          )}
        </div>
        <CardDescription className="text-2xl font-bold text-foreground">
          {priceDisplay}
          <span className="text-sm font-normal text-muted-foreground">/month</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-sm">
          <Coins className="h-4 w-4 text-amber-500" />
          <span>
            <strong>{tier.attentionTokens}</strong> attention tokens/month
          </span>
        </div>

        {tier.expectations.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              Expectations
            </p>
            <ul className="space-y-1">
              {tier.expectations.map((expectation, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                  <span>{expectation}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {isOwnerView ? (
          <Button variant="outline" className="w-full" onClick={onEdit}>
            Edit Tier
          </Button>
        ) : showSelectButton ? (
          <Button
            className="w-full"
            variant={isCurrentTier ? "outline" : "default"}
            onClick={onSelect}
            disabled={isCurrentTier}
          >
            {isCurrentTier ? "Selected" : "Select"}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
