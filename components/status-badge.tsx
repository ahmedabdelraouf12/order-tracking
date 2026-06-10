"use client";

import { Badge } from "@/components/ui/badge";
import { statusColors } from "@/lib/constants";
import { statusLabels } from "@/lib/i18n";
import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <Badge className={cn(statusColors[status])}>{statusLabels[status]}</Badge>;
}
