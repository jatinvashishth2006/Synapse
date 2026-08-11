import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getRequestById, getRequests } from "@/services/apiService";
import type { BusinessRequest } from "@/types/synapseos";
import { useToast } from "@/hooks/use-toast";

export function useBusinessRequests() {
  const [requests, setRequests] = useState<BusinessRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    try {
      setRequests(await getRequests());
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Failed to load requests", description: message, variant: "destructive" });
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchRequests();

    const channel = supabase
      .channel("business_requests_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "business_requests" },
        () => fetchRequests()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchRequests]);

  return { requests, isLoading, refetch: fetchRequests };
}

export function useBusinessRequest(id: string | undefined) {
  const [request, setRequest] = useState<BusinessRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchRequest = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      setRequest(await getRequestById(id));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Failed to load request", description: message, variant: "destructive" });
    }
    setIsLoading(false);
  }, [id, toast]);

  useEffect(() => {
    fetchRequest();
    if (!id) return;

    const channel = supabase
      .channel(`business_request_${id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "business_requests", filter: `id=eq.${id}` },
        () => fetchRequest()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, fetchRequest]);

  return { request, isLoading, refetch: fetchRequest };
}
