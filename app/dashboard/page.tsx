"use client";

import { Banknote, Boxes, CheckCircle2, PackageCheck, RotateCcw, Truck } from "lucide-react";
import { motion } from "motion/react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardCharts } from "@/components/dashboard-charts";
import { orderStatuses } from "@/lib/constants";
import { translations } from "@/lib/i18n";
import { formatCurrency } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

export default function DashboardPage() {
  const { orders, agents, user } = useAppStore();
  const t = translations;
  const scopedOrders = user?.role === "agent" ? orders.filter((order) => order.deliveryAgent?.id === user.agentId) : orders;
  const metrics = [
    { label: t.todayDeliveries, value: scopedOrders.filter((order) => order.status === orderStatuses[5]).length, icon: Truck },
    { label: t.returns, value: scopedOrders.filter((order) => order.status === orderStatuses[6]).length, icon: RotateCcw },
    { label: t.preparing, value: scopedOrders.filter((order) => order.status === orderStatuses[0]).length, icon: Boxes },
    { label: t.delivered, value: scopedOrders.filter((order) => order.status === orderStatuses[5]).length, icon: CheckCircle2 },
    { label: t.cashCollection, value: formatCurrency(scopedOrders.reduce((sum, order) => sum + order.paidAmount, 0)), icon: Banknote },
    {
      label: t.remainingPayments,
      value: formatCurrency(scopedOrders.reduce((sum, order) => sum + order.remainingAmount, 0)),
      icon: PackageCheck
    }
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <p className="text-sm text-muted-foreground">{t.dashboardIntro}</p>
          <h2 className="mt-1 text-2xl font-bold">{t.dashboard}</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <motion.div key={metric.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle>
                    <Icon className="h-5 w-5 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{metric.value}</div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
        <DashboardCharts orders={scopedOrders} agents={agents} />
      </div>
    </AppShell>
  );
}
