"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { Copy, ImagePlus, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/status-badge";
import { orderStatuses } from "@/lib/constants";
import { localizeDemoValue, statusLabels, translations } from "@/lib/i18n";
import { formatCurrency, formatDate, getAppUrl } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";
import { useAppStore } from "@/store/use-app-store";

export function OrderDetailClient({ id }: { id: string }) {
  const { orders, agents, updateOrder, user } = useAppStore();
  const t = translations;
  const order = orders.find((item) => item.id === id);
  const [status, setStatus] = useState<OrderStatus | undefined>(order?.status);
  const [agentId, setAgentId] = useState(order?.deliveryAgent?.id || "");
  const [notes, setNotes] = useState(order?.notes || "");
  const [rejectionReason, setRejectionReason] = useState(order?.rejectionReason || "");
  const [issueImages, setIssueImages] = useState<string[]>(order?.issueImages || []);
  const trackingUrl = useMemo(() => (order ? `${getAppUrl()}/track/${order.trackingCode}` : ""), [order]);

  if (!order) {
    return (
      <Card>
        <CardContent className="flex min-h-64 items-center justify-center text-muted-foreground">
          {t.orderNotFound}
        </CardContent>
      </Card>
    );
  }

  const canAssign = user?.role === "admin";
  const isRefused = status === orderStatuses[9];

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const agent = agents.find((item) => item.id === agentId);
      await updateOrder(id, {
        status,
        deliveryAgent: agent || order?.deliveryAgent,
        notes,
        rejectionReason: isRefused ? rejectionReason : "",
        issueImages
      });
      toast.success("Order updated successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update order");
    }
  }

  function handleImages(files: FileList | null) {
    if (!files) return;
    const names = Array.from(files).map((file) => file.name);
    setIssueImages((current) => [...current, ...names]);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>{order.orderNumber}</CardTitle>
              <CardDescription>
                {localizeDemoValue(order.customerName)} - {order.customerPhone}
              </CardDescription>
            </div>
            <StatusBadge status={order.status} />
          </div>
        </CardHeader>
        <CardContent>
          <form className="grid gap-5" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <Info label={t.store} value={order.storeName} />
              <Info label={t.address} value={localizeDemoValue(order.customerAddress)} />
              <Info label={t.expectedDelivery} value={formatDate(order.expectedDeliveryDate)} />
              <Info label={t.remainingAmount} value={formatCurrency(order.remainingAmount)} />
              <div className="space-y-2">
                <Label>{t.updateStatus}</Label>
                <Select value={status} onValueChange={(value) => setStatus(value as OrderStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {orderStatuses.map((item) => (
                      <SelectItem key={item} value={item}>
                        {statusLabels[item]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t.agent}</Label>
                <Select value={agentId} onValueChange={setAgentId} disabled={!canAssign}>
                  <SelectTrigger>
                    <SelectValue placeholder={t.chooseAgent} />
                  </SelectTrigger>
                  <SelectContent>
                    {agents.map((agent) => (
                      <SelectItem key={agent.id} value={agent.id}>
                        {localizeDemoValue(agent.name)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>{t.agentNotes}</Label>
                <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
              </div>
              {isRefused && (
                <div className="space-y-2 md:col-span-2">
                  <Label>{t.rejectionReason}</Label>
                  <Textarea value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} required />
                </div>
              )}
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="issueImages">{t.issueImages}</Label>
                <div className="flex flex-wrap items-center gap-3">
                  <Input id="issueImages" type="file" multiple onChange={(event) => handleImages(event.target.files)} />
                  <ImagePlus className="h-5 w-5 text-muted-foreground" />
                </div>
                {issueImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2 text-xs text-muted-foreground">
                    {issueImages.map((image) => (
                      <span key={image} className="rounded-full bg-muted px-2 py-1">
                        {image}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <Button type="submit" className="w-fit">
              <Save className="h-4 w-4" />
              {t.saveUpdate}
            </Button>
          </form>
        </CardContent>
      </Card>
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>{t.trackingData}</CardTitle>
          <CardDescription>{t.trackingDataDescription}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="rounded-md border bg-muted p-3 text-sm" dir="ltr">
            {trackingUrl}
          </div>
          <Button variant="outline" className="w-full" onClick={() => navigator.clipboard.writeText(trackingUrl)}>
            <Copy className="h-4 w-4" />
            {t.copyLink}
          </Button>
          <Button asChild className="w-full">
            <Link href={`/track/${order.trackingCode}`}>{t.openCustomerPage}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-muted/40 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-medium">{value}</div>
    </div>
  );
}
