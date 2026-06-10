"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { OrderForm } from "@/components/order-form";
import { OrderTable } from "@/components/order-table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { orderStatuses } from "@/lib/constants";
import { statusLabels, translations } from "@/lib/i18n";
import type { OrderStatus } from "@/lib/types";
import { useAppStore } from "@/store/use-app-store";

export default function OrdersPage() {
  return (
    <Suspense fallback={null}>
      <OrdersPageContent />
    </Suspense>
  );
}

function OrdersPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { orders, user, statusFilter, query, setQuery, setStatusFilter } = useAppStore();
  const t = translations;
  const isNewOrderOpen = searchParams.get("new") === "1";
  const scopedOrders = orders
    .filter((order) => (user?.role === "agent" ? order.deliveryAgent?.id === user.agentId : true))
    .filter((order) => (statusFilter === "all" ? true : order.status === statusFilter))
    .filter((order) => [order.orderNumber, order.customerName, order.customerPhone, order.trackingCode].join(" ").includes(query));

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">{t.ordersIntro}</p>
            <h2 className="mt-1 text-2xl font-bold">{t.orders}</h2>
          </div>
          {user?.role === "admin" && (
            <Button asChild>
              <Link href="/orders?new=1">
                <Plus className="h-4 w-4" />
                {t.newOrder}
              </Link>
            </Button>
          )}
        </div>
        <div className="grid gap-3 md:grid-cols-[1fr_240px]">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder={t.searchOrders} value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as "all" | OrderStatus)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.allStatuses}</SelectItem>
              {orderStatuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {statusLabels[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <OrderTable orders={scopedOrders} />
      </div>
      {user?.role === "admin" && (
        <Dialog
          open={isNewOrderOpen}
          onOpenChange={(open) => {
            router[open ? "push" : "replace"](open ? "/orders?new=1" : "/orders");
          }}
        >
          <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t.createOrderTitle}</DialogTitle>
              <DialogDescription>{t.createOrderDescription}</DialogDescription>
            </DialogHeader>
            <OrderForm variant="modal" />
          </DialogContent>
        </Dialog>
      )}
    </AppShell>
  );
}
