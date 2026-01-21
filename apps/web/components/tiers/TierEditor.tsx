"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { X, Plus } from "lucide-react";

interface TierEditorProps {
  projectId: Id<"projects">;
  tierId?: Id<"sponsorshipTiers">; // If editing existing tier
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave?: () => void;
}

export function TierEditor({
  projectId,
  tierId,
  open,
  onOpenChange,
  onSave,
}: TierEditorProps) {
  const existingTier = useQuery(
    api.tiers.get,
    tierId ? { tierId } : "skip"
  );

  const createTier = useMutation(api.tiers.create);
  const updateTier = useMutation(api.tiers.update);

  const [name, setName] = useState("");
  const [monthlyCost, setMonthlyCost] = useState("");
  const [attentionTokens, setAttentionTokens] = useState("");
  const [expectations, setExpectations] = useState<string[]>([""]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize form when editing existing tier or reset when creating new
  useEffect(() => {
    if (open) {
      if (existingTier) {
        setName(existingTier.name);
        setMonthlyCost((existingTier.monthlyCostCents / 100).toString());
        setAttentionTokens(existingTier.attentionTokens.toString());
        setExpectations(
          existingTier.expectations.length > 0
            ? [...existingTier.expectations]
            : [""]
        );
      } else if (!tierId) {
        // Reset form for new tier creation
        setName("");
        setMonthlyCost("");
        setAttentionTokens("");
        setExpectations([""]);
      }
      setError(null);
    }
  }, [open, existingTier, tierId]);

  const handleAddExpectation = () => {
    setExpectations([...expectations, ""]);
  };

  const handleRemoveExpectation = (index: number) => {
    setExpectations(expectations.filter((_, i) => i !== index));
  };

  const handleExpectationChange = (index: number, value: string) => {
    const newExpectations = [...expectations];
    newExpectations[index] = value;
    setExpectations(newExpectations);
  };

  const handleSubmit = async () => {
    setError(null);

    // Validate
    if (!name.trim()) {
      setError("Tier name is required");
      return;
    }

    const costNumber = parseFloat(monthlyCost);
    if (isNaN(costNumber) || costNumber < 0) {
      setError("Please enter a valid monthly cost");
      return;
    }

    const tokensNumber = parseInt(attentionTokens);
    if (isNaN(tokensNumber) || tokensNumber < 0) {
      setError("Please enter a valid token amount");
      return;
    }

    // Filter out empty expectations
    const filteredExpectations = expectations.filter((e) => e.trim() !== "");

    setIsSubmitting(true);

    try {
      if (tierId) {
        // Update existing tier
        await updateTier({
          tierId,
          name: name.trim(),
          monthlyCostCents: Math.round(costNumber * 100),
          attentionTokens: tokensNumber,
          expectations: filteredExpectations,
        });
      } else {
        // Create new tier
        await createTier({
          projectId,
          name: name.trim(),
          monthlyCostCents: Math.round(costNumber * 100),
          attentionTokens: tokensNumber,
          expectations: filteredExpectations,
        });
      }

      onOpenChange(false);
      onSave?.();

      // Reset form
      setName("");
      setMonthlyCost("");
      setAttentionTokens("");
      setExpectations([""]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save tier");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {tierId ? "Edit Tier" : "Create New Tier"}
          </DialogTitle>
          <DialogDescription>
            Configure the sponsorship tier details. Expectations are soft
            commitments, not contractual obligations.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Tier Name</Label>
            <Input
              id="name"
              placeholder="e.g., Gold, Premium, Enterprise"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cost">Monthly Cost ($)</Label>
              <Input
                id="cost"
                type="number"
                min="0"
                step="1"
                placeholder="100"
                value={monthlyCost}
                onChange={(e) => setMonthlyCost(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tokens">Attention Tokens</Label>
              <Input
                id="tokens"
                type="number"
                min="0"
                step="1"
                placeholder="40"
                value={attentionTokens}
                onChange={(e) => setAttentionTokens(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Expectations (optional)</Label>
            <p className="text-xs text-muted-foreground">
              Soft expectations for sponsors at this tier. Not contractual.
            </p>
            <div className="space-y-2">
              {expectations.map((expectation, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="e.g., Priority issue triage"
                    value={expectation}
                    onChange={(e) =>
                      handleExpectationChange(index, e.target.value)
                    }
                  />
                  {expectations.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveExpectation(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddExpectation}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Expectation
              </Button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : tierId ? "Save Changes" : "Create Tier"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
