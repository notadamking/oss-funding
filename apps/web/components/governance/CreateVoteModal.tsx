"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { X, Plus } from "lucide-react";

interface CreateVoteModalProps {
  projectId: Id<"projects">;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onCreated?: () => void;
  trigger?: React.ReactNode;
}

interface VoteOption {
  id: string;
  label: string;
  description: string;
}

export function CreateVoteModal({
  projectId,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  onCreated,
  trigger,
}: CreateVoteModalProps) {
  const [internalOpen, setInternalOpen] = useState(false);

  // Support both controlled and uncontrolled modes
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const onOpenChange = controlledOnOpenChange || setInternalOpen;
  const createVote = useMutation(api.governanceVotes.create);

  const [type, setType] = useState<"advisory_poll" | "priority_vote" | "direction_vote">("advisory_poll");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState<VoteOption[]>([
    { id: "1", label: "", description: "" },
    { id: "2", label: "", description: "" },
  ]);
  const [durationDays, setDurationDays] = useState("7");
  const [visibility, setVisibility] = useState<"public" | "sponsor_only">("public");
  const [votingMethod, setVotingMethod] = useState<"simple_majority" | "ranked_choice" | "quadratic">("quadratic");
  const [publishImmediately, setPublishImmediately] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddOption = () => {
    if (options.length >= 10) return;
    setOptions([
      ...options,
      { id: Date.now().toString(), label: "", description: "" },
    ]);
  };

  const handleRemoveOption = (id: string) => {
    if (options.length <= 2) return;
    setOptions(options.filter((o) => o.id !== id));
  };

  const handleOptionChange = (
    id: string,
    field: "label" | "description",
    value: string
  ) => {
    setOptions(
      options.map((o) => (o.id === id ? { ...o, [field]: value } : o))
    );
  };

  const handleSubmit = async () => {
    setError(null);

    // Validate
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    if (!description.trim()) {
      setError("Description is required");
      return;
    }

    const validOptions = options.filter((o) => o.label.trim());
    if (validOptions.length < 2) {
      setError("At least 2 options are required");
      return;
    }

    const duration = parseInt(durationDays);
    if (isNaN(duration) || duration < 1 || duration > 30) {
      setError("Duration must be between 1 and 30 days");
      return;
    }

    setIsSubmitting(true);

    try {
      await createVote({
        projectId,
        type,
        title: title.trim(),
        description: description.trim(),
        options: validOptions.map((o) => ({
          id: o.id,
          label: o.label.trim(),
          description: o.description.trim() || undefined,
        })),
        durationDays: duration,
        visibility,
        votingMethod,
        publishImmediately,
      });

      onOpenChange(false);
      onCreated?.();

      // Reset form
      setTitle("");
      setDescription("");
      setOptions([
        { id: "1", label: "", description: "" },
        { id: "2", label: "", description: "" },
      ]);
      setDurationDays("7");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create vote");
    } finally {
      setIsSubmitting(false);
    }
  };

  const defaultTrigger = (
    <Button>
      <Plus className="h-4 w-4 mr-2" />
      Create Vote
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger !== undefined ? (
        <span onClick={() => onOpenChange(true)}>{trigger}</span>
      ) : (
        <span onClick={() => onOpenChange(true)}>{defaultTrigger}</span>
      )}
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Governance Vote</DialogTitle>
          <DialogDescription>
            Create a poll to gather advisory input from your sponsors.
            All votes are advisory only - you retain full authority.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Vote Type */}
          <div className="space-y-2">
            <Label>Vote Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="advisory_poll">
                  Advisory Poll - General signal gathering
                </SelectItem>
                <SelectItem value="priority_vote">
                  Priority Vote - Rank issues/features
                </SelectItem>
                <SelectItem value="direction_vote">
                  Direction Vote - Strategic decisions
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="What should we prioritize next?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Provide context about what you're asking and how results will be used..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          {/* Options */}
          <div className="space-y-2">
            <Label>Options (2-10)</Label>
            <div className="space-y-3">
              {options.map((option, index) => (
                <div key={option.id} className="flex gap-2 items-start">
                  <div className="flex-1 space-y-1">
                    <Input
                      placeholder={`Option ${index + 1}`}
                      value={option.label}
                      onChange={(e) =>
                        handleOptionChange(option.id, "label", e.target.value)
                      }
                    />
                    <Input
                      placeholder="Description (optional)"
                      value={option.description}
                      onChange={(e) =>
                        handleOptionChange(option.id, "description", e.target.value)
                      }
                      className="text-sm"
                    />
                  </div>
                  {options.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveOption(option.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              {options.length < 10 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddOption}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Option
                </Button>
              )}
            </div>
          </div>

          {/* Settings Row */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Duration (days)</Label>
              <Select value={durationDays} onValueChange={setDurationDays}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 days</SelectItem>
                  <SelectItem value="7">7 days</SelectItem>
                  <SelectItem value="14">14 days</SelectItem>
                  <SelectItem value="30">30 days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Visibility</Label>
              <Select value={visibility} onValueChange={(v) => setVisibility(v as typeof visibility)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="sponsor_only">Sponsors Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Voting Method</Label>
              <Select value={votingMethod} onValueChange={(v) => setVotingMethod(v as typeof votingMethod)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="quadratic">Quadratic</SelectItem>
                  <SelectItem value="simple_majority">Simple</SelectItem>
                  <SelectItem value="ranked_choice">Ranked Choice</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Publish Toggle */}
          <div className="flex items-center justify-between py-2">
            <div className="space-y-0.5">
              <Label>Publish Immediately</Label>
              <p className="text-xs text-muted-foreground">
                {publishImmediately
                  ? "Vote will be active as soon as it's created"
                  : "Vote will be saved as draft"}
              </p>
            </div>
            <Switch
              checked={publishImmediately}
              onCheckedChange={setPublishImmediately}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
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
            {isSubmitting
              ? "Creating..."
              : publishImmediately
                ? "Create & Publish"
                : "Save as Draft"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
