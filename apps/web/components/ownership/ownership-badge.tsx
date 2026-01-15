"use client";

import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { User, Users, Building2, HelpCircle } from "lucide-react";

type OwnerType = "individual" | "community" | "company";
type CompanyType = "for_profit" | "public_benefit" | "non_profit";

interface OwnershipBadgeProps {
  ownerType?: OwnerType;
  ownerName?: string;
  companyType?: CompanyType;
  showTooltip?: boolean;
  size?: "sm" | "default";
}

const OWNER_TYPE_LABELS = {
  individual: "Individual",
  community: "Community",
  company: "Company",
};

const COMPANY_TYPE_LABELS = {
  for_profit: "For-Profit",
  public_benefit: "Public Benefit",
  non_profit: "Non-Profit",
};

const OWNER_TYPE_ICONS = {
  individual: User,
  community: Users,
  company: Building2,
};

const OWNER_TYPE_VARIANTS = {
  individual: "secondary" as const,
  community: "default" as const,
  company: "outline" as const,
};

export function OwnershipBadge({
  ownerType,
  ownerName,
  companyType,
  showTooltip = true,
  size = "default",
}: OwnershipBadgeProps) {
  if (!ownerType) {
    return (
      <Badge variant="outline" className={size === "sm" ? "text-xs px-2 py-0" : ""}>
        <HelpCircle className={size === "sm" ? "h-3 w-3 mr-1" : "h-4 w-4 mr-1.5"} />
        Unclassified
      </Badge>
    );
  }

  const Icon = OWNER_TYPE_ICONS[ownerType];
  const label = OWNER_TYPE_LABELS[ownerType];
  const variant = OWNER_TYPE_VARIANTS[ownerType];

  const badge = (
    <Badge variant={variant} className={size === "sm" ? "text-xs px-2 py-0" : ""}>
      <Icon className={size === "sm" ? "h-3 w-3 mr-1" : "h-4 w-4 mr-1.5"} />
      {label}
      {ownerType === "company" && companyType && (
        <span className="ml-1 opacity-70">
          ({COMPANY_TYPE_LABELS[companyType]})
        </span>
      )}
    </Badge>
  );

  if (!showTooltip || !ownerName) {
    return badge;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{badge}</TooltipTrigger>
        <TooltipContent>
          <p className="font-medium">{ownerName}</p>
          <p className="text-xs text-muted-foreground">
            {ownerType === "company" && companyType
              ? `${COMPANY_TYPE_LABELS[companyType]} Company`
              : OWNER_TYPE_LABELS[ownerType]}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
