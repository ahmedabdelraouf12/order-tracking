"use client";

import { Toaster } from "sonner";
import { BackendSync } from "@/components/backend-sync";

export function AppRuntime() {
  return (
    <>
      <BackendSync />
      <Toaster richColors position="top-right" />
    </>
  );
}
