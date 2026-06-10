export type OrderStatus =
  | "Preparing"
  | "Out for shipping"
  | "Picked up by agent"
  | "On the way"
  | "Arrived for delivery"
  | "Delivered"
  | "Returned"
  | "No one available"
  | "Reschedule delivery"
  | "Refused delivery";

export type PaymentType = "prepaid" | "cash" | "deposit";

export type UserRole = "admin" | "agent";

export type DeliveryAgent = {
  id: string;
  name: string;
  phone: string;
  area: string;
  active: boolean;
};

export type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  storeName: string;
  status: OrderStatus;
  expectedDeliveryDate: string;
  deliveryAgent?: DeliveryAgent;
  paymentType: PaymentType;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  inspectionAllowed: boolean;
  trackingCode: string;
  notes?: string;
  rejectionReason?: string;
  issueImages: string[];
  createdAt: string;
  updatedAt: string;
};

export type AuthUser = {
  id: string;
  name: string;
  role: UserRole;
  agentId?: string;
};

export type OrderInput = Omit<Order, "id" | "trackingCode" | "createdAt" | "updatedAt">;
