"use client";

import Link from "next/link";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { localizeDemoValue, translations } from "@/lib/i18n";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Order } from "@/lib/types";

export function OrderTable({ orders }: { orders: Order[] }) {
  const t = translations;

  if (!orders.length) {
    return (
      <Card>
        <CardContent className="flex min-h-48 items-center justify-center text-center text-muted-foreground">
          {t.noMatchingOrders}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.orderNumber}</TableHead>
              <TableHead>{t.customer}</TableHead>
              <TableHead>{t.status}</TableHead>
              <TableHead>{t.agent}</TableHead>
              <TableHead>{t.expectedDelivery}</TableHead>
              <TableHead>{t.remaining}</TableHead>
              <TableHead className="w-16">{t.open}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.orderNumber}</TableCell>
                <TableCell>
                  <div className="font-medium">{localizeDemoValue(order.customerName)}</div>
                  <div className="text-xs text-muted-foreground" dir="ltr">
                    {order.customerPhone}
                  </div>
                </TableCell>
                <TableCell>
                  <StatusBadge status={order.status} />
                </TableCell>
                <TableCell>{localizeDemoValue(order.deliveryAgent?.name) || t.unassigned}</TableCell>
                <TableCell>{formatDate(order.expectedDeliveryDate)}</TableCell>
                <TableCell>{formatCurrency(order.remainingAmount)}</TableCell>
                <TableCell>
                  <Button asChild variant="ghost" size="icon">
                    <Link href={`/orders/${order.id}`} aria-label="Open order">
                      <Eye className="h-4 w-4" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
