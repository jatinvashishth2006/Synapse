import { History, MessagesSquare, GitBranch, CalendarClock, BookOpen, CheckCircle2, XCircle, Sparkles } from "lucide-react";
import type { AuditTrailEntry } from "@/types/synapseos";

function iconForEvent(entry: AuditTrailEntry) {
  const text = entry.event.toLowerCase();
  if (text.includes("teams")) return MessagesSquare;
  if (text.includes("github")) return GitBranch;
  if (text.includes("outlook") || text.includes("meeting")) return CalendarClock;
  if (text.includes("notion")) return BookOpen;
  if (text.includes("approved")) return CheckCircle2;
  if (text.includes("rejected")) return XCircle;
  if (text.includes("orchestrat")) return Sparkles;
  return History;
}

export function AuditTimeline({ entries }: { entries: AuditTrailEntry[] }) {
  return (
    <div className="space-y-4">
      {entries.map((entry, i) => {
        const Icon = iconForEvent(entry);
        return (
          <div key={i} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
                <Icon className="h-3.5 w-3.5" />
              </div>
              {i < entries.length - 1 && <div className="w-px flex-1 bg-border" />}
            </div>
            <div className="pb-4">
              <p className="text-sm font-medium text-foreground">{entry.event}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(entry.timestamp).toLocaleString()}
                {entry.user ? ` · ${entry.user}` : ""}
              </p>
              {entry.consensus && (
                <p className="text-xs text-muted-foreground">Consensus: {entry.consensus}</p>
              )}
              {entry.notion_url && (
                <a
                  href={entry.notion_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-accent hover:underline"
                >
                  View Notion record
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
