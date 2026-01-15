"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, Search, DollarSign, Link2 } from "lucide-react";
import { PackageList } from "@/components/packages";

export default function PackagesPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const unlinkedPackages = useQuery(api.packages.listByStatus, {
    status: "unlinked",
    limit: 20,
  });

  const verifiedPackages = useQuery(api.packages.listByStatus, {
    status: "verified",
    limit: 20,
  });

  const packagesWithFunds = useQuery(api.packages.getPackagesWithFunds, {
    limit: 10,
  });

  const searchResults = useQuery(
    api.packages.search,
    searchQuery.length >= 2 ? { query: searchQuery, limit: 10 } : "skip"
  );

  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Packages</h1>
        <p className="text-muted-foreground mt-2">
          Discover and fund NPM packages. Packages can accumulate funding even before
          being linked to a project.
        </p>
      </div>

      {/* Search */}
      <div className="flex gap-3 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search packages..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Search Results */}
      {searchQuery.length >= 2 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Search Results</CardTitle>
          </CardHeader>
          <CardContent>
            {searchResults === undefined ? (
              <div className="space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : searchResults.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No packages found for &quot;{searchQuery}&quot;
              </p>
            ) : (
              <div className="divide-y">
                {searchResults.map((pkg) => (
                  <Link
                    key={pkg._id}
                    href={`/packages/${encodeURIComponent(pkg.name)}`}
                    className="flex items-center justify-between py-3 hover:bg-muted/50 -mx-4 px-4 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Package className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-mono font-medium">{pkg.name}</p>
                        {pkg.description && (
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {pkg.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge
                      variant={pkg.linkStatus === "verified" ? "default" : "secondary"}
                    >
                      {pkg.linkStatus === "verified" ? "Linked" : "Unlinked"}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Featured: Packages with Funds */}
      {packagesWithFunds && packagesWithFunds.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Packages with Accumulated Funds
            </CardTitle>
            <CardDescription>
              These packages have received funding but haven&apos;t been linked to projects yet.
              Claim them to receive the funds!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {packagesWithFunds.map((pkg) => (
                <Link
                  key={pkg._id}
                  href={`/packages/${encodeURIComponent(pkg.name)}`}
                  className="flex items-center justify-between py-3 hover:bg-muted/50 -mx-4 px-4 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Package className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-mono font-medium">{pkg.name}</p>
                      {pkg.description && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {pkg.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-green-600 font-medium">
                      ${(pkg.accumulatedFundsCents / 100).toFixed(2)}
                    </span>
                    <Badge variant="secondary">Unclaimed</Badge>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Package Tabs */}
      <Tabs defaultValue="verified" className="space-y-6">
        <TabsList>
          <TabsTrigger value="verified">
            <Link2 className="h-4 w-4 mr-2" />
            Linked Packages
            {verifiedPackages && (
              <Badge variant="secondary" className="ml-2">
                {verifiedPackages.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="unlinked">
            Unlinked Packages
            {unlinkedPackages && (
              <Badge variant="secondary" className="ml-2">
                {unlinkedPackages.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="verified">
          <PackageList
            status="verified"
            emptyMessage="No linked packages yet. Projects can link their NPM packages for integrated funding."
          />
        </TabsContent>

        <TabsContent value="unlinked">
          <PackageList
            status="unlinked"
            emptyMessage="No unlinked packages. Packages are discovered when sponsors attempt to fund them."
          />
        </TabsContent>
      </Tabs>

      {/* How It Works */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>How Package Funding Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <h4 className="font-medium text-foreground mb-2">1. Fund Any Package</h4>
              <p>
                Sponsors can fund any NPM package, even if it&apos;s not yet linked to a project.
                Funds accumulate until the package is claimed.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-foreground mb-2">2. Link to Project</h4>
              <p>
                Project maintainers can link their packages by verifying the
                repository field in package.json points to their project.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-foreground mb-2">3. Receive Funds</h4>
              <p>
                Once linked, accumulated funds transfer to the project pool.
                Future package funding goes directly to the project.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
