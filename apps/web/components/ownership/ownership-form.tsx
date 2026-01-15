"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { User, Users, Building2, AlertCircle } from "lucide-react";

type OwnerType = "individual" | "community" | "company";
type CompanyType = "for_profit" | "public_benefit" | "non_profit";

interface OwnershipFormProps {
  projectId: Id<"projects">;
  projectName: string;
  initialOwnerType?: OwnerType;
  initialOwnerName?: string;
  initialCompanyType?: CompanyType;
  onComplete?: () => void;
  isInitialSetup?: boolean;
}

const OWNER_TYPE_OPTIONS = [
  {
    value: "individual" as const,
    label: "Individual",
    description: "Maintained by a single person",
    icon: User,
  },
  {
    value: "community" as const,
    label: "Community",
    description: "Open collective or community-maintained",
    icon: Users,
  },
  {
    value: "company" as const,
    label: "Company",
    description: "Backed by an organization or company",
    icon: Building2,
  },
];

const COMPANY_TYPE_OPTIONS = [
  {
    value: "for_profit" as const,
    label: "For-Profit",
    description: "Traditional commercial entity",
  },
  {
    value: "public_benefit" as const,
    label: "Public Benefit",
    description: "B-Corp or similar public benefit corporation",
  },
  {
    value: "non_profit" as const,
    label: "Non-Profit",
    description: "501(c)(3) or equivalent non-profit organization",
  },
];

export function OwnershipForm({
  projectId,
  projectName,
  initialOwnerType,
  initialOwnerName,
  initialCompanyType,
  onComplete,
  isInitialSetup = false,
}: OwnershipFormProps) {
  const [ownerType, setOwnerType] = useState<OwnerType | undefined>(initialOwnerType);
  const [ownerName, setOwnerName] = useState(initialOwnerName || "");
  const [companyType, setCompanyType] = useState<CompanyType | undefined>(initialCompanyType);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateOwnership = useMutation(api.projects.updateOwnership);

  const handleSubmit = async () => {
    if (!ownerType) {
      setError("Please select an owner type");
      return;
    }
    if (!ownerName.trim()) {
      setError("Please enter an owner name");
      return;
    }
    if (ownerType === "company" && !companyType) {
      setError("Please select a company type");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await updateOwnership({
        projectId,
        ownerType,
        ownerName: ownerName.trim(),
        companyType: ownerType === "company" ? companyType : undefined,
        reason: isInitialSetup ? "Initial ownership classification" : undefined,
      });
      onComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update ownership");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Ownership Classification
          {isInitialSetup && (
            <Badge variant="secondary">Required</Badge>
          )}
        </CardTitle>
        <CardDescription>
          {isInitialSetup
            ? `Set up the ownership classification for ${projectName}. This helps sponsors understand who maintains the project.`
            : `Update the ownership classification for ${projectName}.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Owner Type Selection */}
        <div className="space-y-3">
          <Label>Owner Type</Label>
          <div className="grid gap-3 md:grid-cols-3">
            {OWNER_TYPE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isSelected = ownerType === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setOwnerType(option.value);
                    if (option.value !== "company") {
                      setCompanyType(undefined);
                    }
                  }}
                  className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-muted hover:border-muted-foreground/50"
                  }`}
                >
                  <Icon className={`h-6 w-6 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                  <span className={`font-medium ${isSelected ? "text-primary" : ""}`}>
                    {option.label}
                  </span>
                  <span className="text-xs text-muted-foreground text-center">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Owner Name Input */}
        <div className="space-y-2">
          <Label htmlFor="ownerName">
            {ownerType === "individual"
              ? "Your Name"
              : ownerType === "community"
              ? "Community/Organization Name"
              : "Company Name"}
          </Label>
          <Input
            id="ownerName"
            placeholder={
              ownerType === "individual"
                ? "e.g., Jane Developer"
                : ownerType === "community"
                ? "e.g., Open Source Contributors"
                : "e.g., Acme Corp"
            }
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
          />
        </div>

        {/* Company Type (only for company owner type) */}
        {ownerType === "company" && (
          <div className="space-y-2">
            <Label>Company Type</Label>
            <Select
              value={companyType}
              onValueChange={(value) => setCompanyType(value as CompanyType)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select company type..." />
              </SelectTrigger>
              <SelectContent>
                {COMPANY_TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex flex-col">
                      <span>{option.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {option.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Info Alert */}
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Ownership classification is visible to sponsors and helps them make informed
            funding decisions. Changes are logged and may require re-verification.
          </AlertDescription>
        </Alert>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || !ownerType || !ownerName.trim()}
          className="w-full"
        >
          {isSubmitting
            ? "Saving..."
            : isInitialSetup
            ? "Complete Setup"
            : "Update Ownership"}
        </Button>
      </CardContent>
    </Card>
  );
}
