import type { OrderStatus, PaymentType } from "@/lib/types";

export const orderStatuses: OrderStatus[] = [
  "Preparing",
  "Out for shipping",
  "Picked up by agent",
  "On the way",
  "Arrived for delivery",
  "Delivered",
  "Returned",
  "No one available",
  "Reschedule delivery",
  "Refused delivery"
];

export const paymentTypes: { value: PaymentType; label: string }[] = [
  { value: "prepaid", label: "Prepaid" },
  { value: "cash", label: "Cash on delivery" },
  { value: "deposit", label: "Deposit" }
];

export const statusColors: Record<OrderStatus, string> = {
  Preparing: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  "Out for shipping": "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  "Picked up by agent": "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
  "On the way": "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200",
  "Arrived for delivery": "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
  Delivered: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  Returned: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
  "No one available": "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  "Reschedule delivery": "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200",
  "Refused delivery": "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200"
};
