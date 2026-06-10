import { AppShell } from "@/components/layout/app-shell";
import { OrderDetailClient } from "@/components/order-detail-client";

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  return (
    <AppShell>
      <OrderDetailClient id={params.id} />
    </AppShell>
  );
}
