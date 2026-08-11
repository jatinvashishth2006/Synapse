import { Wallet, Rocket, Users, Sparkles, FileText, ShieldCheck, type LucideIcon } from "lucide-react";

export function getCategoryIcon(category: string): LucideIcon {
  switch (category) {
    case "Budget Approval":
      return Wallet;
    case "Product Launch":
      return Rocket;
    case "Hiring":
      return Users;
    case "New Feature":
      return Sparkles;
    case "Vendor Contract":
      return FileText;
    case "Policy Change":
      return ShieldCheck;
    default:
      return FileText;
  }
}
