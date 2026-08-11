import { useCallback, useEffect, useState } from "react";
import { getNotionSops, getNotionStatus } from "@/services/apiService";
import type { NotionSop, NotionStatus } from "@/types/synapseos";
import { useToast } from "@/hooks/use-toast";

export function useNotionKnowledgeBase() {
  const [sops, setSops] = useState<NotionSop[]>([]);
  const [status, setStatus] = useState<NotionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [sopList, notionStatus] = await Promise.all([getNotionSops(), getNotionStatus()]);
      setSops(sopList);
      setStatus(notionStatus);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Failed to load Notion data", description: message, variant: "destructive" });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { sops, status, isLoading, refetch: fetchAll };
}
