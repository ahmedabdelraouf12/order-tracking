"use client";

import { CheckCircle2, PackageSearch, Truck } from "lucide-react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { orderStatuses } from "@/lib/constants";
import { localizeDemoValue, statusLabels, translations } from "@/lib/i18n";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

export function TrackingClient({ trackingCode }: { trackingCode: string }) {
  const { orders } = useAppStore();
  const t = translations;
  const order = orders.find((item) => item.trackingCode === trackingCode);
  const activeIndex = order ? orderStatuses.indexOf(order.status) : -1;

  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
            <PackageSearch className="h-10 w-10 text-muted-foreground" />
            <h1 className="text-xl font-semibold">{t.shipmentNotFound}</h1>
            <p className="text-sm text-muted-foreground">{t.shipmentNotFoundDescription}</p>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-10 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Truck className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">{t.trackShipment}</p>
              <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={order.status} />
            <span className="text-sm text-muted-foreground">
              {t.expectedDeliveryPrefix} {formatDate(order.expectedDeliveryDate)}
            </span>
          </div>
        </div>
      </section>
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle>{t.orderState}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {orderStatuses.slice(0, 6).map((status, index) => {
              const complete = index <= activeIndex;
              return (
                <motion.div
                  key={status}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3"
                >
                  <span className={complete ? "text-primary" : "text-muted-foreground"}>
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <span className={complete ? "font-medium" : "text-muted-foreground"}>{statusLabels[status]}</span>
                </motion.div>
              );
            })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t.shipmentDetails}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row label={t.customer} value={localizeDemoValue(order.customerName)} />
            <Row label={t.store} value={order.storeName} />
            <Row label={t.paymentRemaining} value={formatCurrency(order.remainingAmount)} />
            <Row label={t.inspection} value={order.inspectionAllowed ? t.allowed : t.notAllowed} />
            {order.notes && <Row label={t.notes} value={localizeDemoValue(order.notes)} />}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b pb-2 last:border-b-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-left font-medium">{value}</span>
    </div>
  );
}
