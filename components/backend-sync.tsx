"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { useAppStore } from "@/store/use-app-store";

export function BackendSync() {
  const hydrateFromBackend = useAppStore((state) => state.hydrateFromBackend);
  const backendError = useAppStore((state) => state.backendError);

  useEffect(() => {
    hydrateFromBackend();
  }, [hydrateFromBackend]);

  useEffect(() => {
    if (backendError) {
      toast.warning("Backend is not reachable. Showing local demo data.");
    }
  }, [backendError]);

  return null;
}
