import { useState } from "react";
import { Plus } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createRequest } from "@/services/apiService";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const CATEGORIES = ["Budget Approval", "Product Launch", "Hiring", "New Feature", "Vendor Contract", "Policy Change"];
const PRIORITIES = ["Low", "Medium", "High"];

interface NewRequestDialogProps {
  onCreated?: () => void;
  triggerClassName?: string;
}

export function NewRequestDialog({ onCreated, triggerClassName }: NewRequestDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const [form, setForm] = useState({
    title: "",
    category: "Budget Approval",
    requested_by: "",
    department: "",
    amount_requested: "",
    priority: "Medium",
    description: "",
  });

  const resetForm = () =>
    setForm({
      title: "",
      category: "Budget Approval",
      requested_by: "",
      department: "",
      amount_requested: "",
      priority: "Medium",
      description: "",
    });

  const handleSubmit = async () => {
    if (!form.title || !form.requested_by || !form.department) {
      toast({ title: "Missing fields", description: "Title, requester, and department are required.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      await createRequest({
        title: form.title,
        category: form.category,
        requested_by: form.requested_by,
        department: form.department,
        amount_requested: form.amount_requested ? Number(form.amount_requested) : 0,
        priority: form.priority,
        description: form.description,
      });
    } catch (error) {
      setIsSubmitting(false);
      const message = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Failed to submit request", description: message, variant: "destructive" });
      return;
    }
    setIsSubmitting(false);

    toast({ title: "Request submitted", description: "Your business request has been created." });
    resetForm();
    setOpen(false);
    onCreated?.();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className={cn("bg-gradient-primary shadow-glow hover:opacity-90", triggerClassName)}>
          <Plus />
          New Request
        </Button>
      </DialogTrigger>
      <DialogContent className="glass-panel max-w-lg border-primary/20">
        <DialogHeader>
          <DialogTitle className="font-display">Submit Business Request</DialogTitle>
          <DialogDescription>
            SynapseOS will orchestrate the multi-agent AI network to analyze this request.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Q3 Marketing Budget Increase"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="requested_by">Requested By</Label>
              <Input
                id="requested_by"
                value={form.requested_by}
                onChange={(e) => setForm((f) => ({ ...f, requested_by: e.target.value }))}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                placeholder="e.g. Marketing"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount Requested ($)</Label>
            <Input
              id="amount"
              type="number"
              value={form.amount_requested}
              onChange={(e) => setForm((f) => ({ ...f, amount_requested: e.target.value }))}
              placeholder="0"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe the business request in detail..."
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-gradient-primary hover:opacity-90">
            {isSubmitting ? "Submitting..." : "Submit Request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
