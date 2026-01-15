"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { TierList } from "./TierList";
import { TierEditor } from "./TierEditor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, RefreshCw, Trash2 } from "lucide-react";

interface TierManagerProps {
  projectId: Id<"projects">;
}

export function TierManager({ projectId }: TierManagerProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTierId, setEditingTierId] = useState<Id<"sponsorshipTiers"> | undefined>();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingTierId, setDeletingTierId] = useState<Id<"sponsorshipTiers"> | undefined>();

  const tiers = useQuery(api.tiers.listByProject, { projectId });
  const initializeDefaults = useMutation(api.tiers.initializeDefaults);
  const deleteTier = useMutation(api.tiers.remove);

  const handleCreateNew = () => {
    setEditingTierId(undefined);
    setEditorOpen(true);
  };

  const handleEditTier = (tierId: Id<"sponsorshipTiers">) => {
    setEditingTierId(tierId);
    setEditorOpen(true);
  };

  const handleDeleteTier = (tierId: Id<"sponsorshipTiers">) => {
    setDeletingTierId(tierId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingTierId) return;
    try {
      await deleteTier({ tierId: deletingTierId });
    } catch (err) {
      console.error("Failed to delete tier:", err);
    }
    setDeleteDialogOpen(false);
    setDeletingTierId(undefined);
  };

  const handleResetToDefaults = async () => {
    try {
      await initializeDefaults({ projectId });
    } catch (err) {
      console.error("Failed to initialize defaults:", err);
    }
  };

  const hasTiers = tiers && tiers.length > 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Sponsorship Tiers</CardTitle>
              <CardDescription>
                Configure funding levels with associated benefits for sponsors.
                Expectations are soft commitments, not contractual obligations.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              {!hasTiers && (
                <Button variant="outline" onClick={handleResetToDefaults}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Use Defaults
                </Button>
              )}
              <Button onClick={handleCreateNew}>
                <Plus className="h-4 w-4 mr-2" />
                Add Tier
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {hasTiers ? (
            <div className="space-y-4">
              <TierList
                projectId={projectId}
                isOwnerView={true}
                onEditTier={handleEditTier}
                showSelectButton={false}
              />

              {/* Delete buttons shown separately for owner view */}
              <div className="flex flex-wrap gap-2 pt-4 border-t">
                {tiers.map((tier) => (
                  <Button
                    key={tier._id}
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDeleteTier(tier._id)}
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Delete {tier.name}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No sponsorship tiers configured yet.</p>
              <p className="text-sm mt-2">
                Create custom tiers or use platform defaults to get started.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <TierEditor
        projectId={projectId}
        tierId={editingTierId}
        open={editorOpen}
        onOpenChange={setEditorOpen}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Tier</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this tier? This action cannot be
              undone. Sponsors currently at this tier will not be affected until
              their next renewal.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
