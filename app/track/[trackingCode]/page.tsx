import { TrackingClient } from "@/components/tracking-client";

export default function TrackingPage({ params }: { params: { trackingCode: string } }) {
  return <TrackingClient trackingCode={params.trackingCode} />;
}
