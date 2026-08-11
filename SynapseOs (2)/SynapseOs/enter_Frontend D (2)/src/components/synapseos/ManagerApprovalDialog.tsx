import { useState } from "react";
import { Check, X, Loader2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ManagerApprovalDialogProps {
  decision: "Approved" | "Rejected";
  onConfirm: (managerName: string, comment?: string) => Promise<void>;
  disabled?: boolean;
}

export function ManagerApprovalDialog({ decision, onConfirm, disabled }: ManagerApprovalDialogProps) {
  const [open, setOpen] = useState(false);
  const [managerName, setManagerName] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isApprove = decision === "Approved";

  const handleConfirm = async () => {
    if (!managerName.trim()) return;
    setIsSubmitting(true);
    await onConfirm(managerName.trim(), comment.trim() || undefined);
    setIsSubmitting(false);
    setOpen(false);
    setManagerName("");
    setComment("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          disabled={disabled}
          className={cn(
            isApprove
              ? "bg-success text-success-foreground hover:bg-success/90"
              : "",
          )}
          variant={isApprove ? "default" : "destructive"}
        >
          {isApprove ? <Check /> : <X />}
          {isApprove ? "Approve Decision" : "Reject Request"}
        </Button>
      </DialogTrigger>
      <DialogContent className="glass-panel max-w-md border-primary/20">
        <DialogHeader>
          <DialogTitle className="font-display">
            {isApprove ? "Approve by Manager" : "Reject by Manager"}
          </DialogTitle>
          <DialogDescription>
            Confirm your identity to record this decision in the Enterprise Decision Memory Graph.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="manager-name">Manager Name</Label>
            <Input
              id="manager-name"
              value={managerName}
              onChange={(e) => setManagerName(e.target.value)}
              placeholder="e.g. Priya Sharma, VP Engineering"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="manager-comment">Comment (optional)</Label>
            <Textarea
              id="manager-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={isApprove ? "Any conditions or notes for this approval..." : "Reason for rejection..."}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!managerName.trim() || isSubmitting}
            className={isApprove ? "bg-success text-success-foreground hover:bg-success/90" : ""}
            variant={isApprove ? "default" : "destructive"}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" />
                Submitting...
              </>
            ) : isApprove ? (
              "Confirm Approval"
            ) : (
              "Confirm Rejection"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
