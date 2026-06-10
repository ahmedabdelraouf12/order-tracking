"use client";

import { useState } from "react";
import { useFormik, type FormikProps } from "formik";
import { useRouter } from "next/navigation";
import { Copy, PackagePlus } from "lucide-react";
import { toast } from "sonner";
import * as Yup from "yup";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { orderStatuses, paymentTypes } from "@/lib/constants";
import { localizeDemoValue, paymentTypeLabels, statusLabels, translations } from "@/lib/i18n";
import { getAppUrl } from "@/lib/utils";
import type { Order, OrderInput, OrderStatus, PaymentType } from "@/lib/types";
import { useAppStore } from "@/store/use-app-store";

type OrderFormProps = {
  variant?: "page" | "modal";
};

type OrderFormValues = {
  orderNumber: string;
  storeName: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  expectedDeliveryDate: string;
  status: OrderStatus;
  deliveryAgent: string;
  paymentType: PaymentType;
  totalAmount: string;
  paidAmount: string;
  inspectionAllowed: boolean;
  notes: string;
};

const orderValidationSchema = Yup.object({
  orderNumber: Yup.string().trim().required("Order number is required"),
  storeName: Yup.string().trim().required("Store name is required"),
  customerName: Yup.string().trim().required("Customer name is required"),
  customerPhone: Yup.string()
    .trim()
    .matches(/^[0-9+\-\s]{8,20}$/, "Enter a valid phone number")
    .required("Customer phone is required"),
  customerAddress: Yup.string().trim().min(5, "Address is too short").required("Customer address is required"),
  expectedDeliveryDate: Yup.string().required("Expected delivery date is required"),
  status: Yup.string().oneOf(orderStatuses).required("Status is required"),
  deliveryAgent: Yup.string().required("Delivery agent is required"),
  paymentType: Yup.string()
    .oneOf(paymentTypes.map((type) => type.value))
    .required("Payment type is required"),
  totalAmount: Yup.number().typeError("Total amount must be a number").min(0).required("Total amount is required"),
  paidAmount: Yup.number()
    .typeError("Paid amount must be a number")
    .min(0)
    .max(Yup.ref("totalAmount"), "Paid amount cannot exceed total")
    .required("Paid amount is required")
});

export function OrderForm({ variant = "page" }: OrderFormProps) {
  const router = useRouter();
  const { agents, createOrder } = useAppStore();
  const t = translations;
  const [created, setCreated] = useState<Order | null>(null);

  const formik = useFormik<OrderFormValues>({
    enableReinitialize: true,
    initialValues: {
      orderNumber: "",
      storeName: "",
      customerName: "",
      customerPhone: "",
      customerAddress: "",
      expectedDeliveryDate: "",
      status: orderStatuses[0],
      deliveryAgent: agents[0]?.id || "",
      paymentType: "cash",
      totalAmount: "",
      paidAmount: "",
      inspectionAllowed: true,
      notes: ""
    },
    validationSchema: orderValidationSchema,
    onSubmit: async (values, helpers) => {
      try {
        const agent = agents.find((item) => item.id === values.deliveryAgent);
        const totalAmount = Number(values.totalAmount || 0);
        const paidAmount = Number(values.paidAmount || 0);
        const input: OrderInput = {
          orderNumber: values.orderNumber.trim(),
          customerName: values.customerName.trim(),
          customerPhone: values.customerPhone.trim(),
          customerAddress: values.customerAddress.trim(),
          storeName: values.storeName.trim(),
          status: values.status,
          expectedDeliveryDate: values.expectedDeliveryDate,
          deliveryAgent: agent,
          paymentType: values.paymentType,
          totalAmount,
          paidAmount,
          remainingAmount: Math.max(totalAmount - paidAmount, 0),
          inspectionAllowed: values.inspectionAllowed,
          notes: values.notes.trim(),
          rejectionReason: "",
          issueImages: []
        };
        const order = await createOrder(input);
        setCreated(order);
        helpers.resetForm();
        toast.success("Order created successfully");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not create order");
      }
    }
  });

  const trackingUrl = created ? `${getAppUrl()}/track/${created.trackingCode}` : "";
  const formContent = (
    <form className="grid gap-5" onSubmit={formik.handleSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field formik={formik} name="orderNumber" label={t.orderNumber} placeholder="ORD-1005" required />
        <Field formik={formik} name="storeName" label={t.storeName} placeholder="Blue Store" required />
        <Field formik={formik} name="customerName" label={t.customerName} required />
        <Field formik={formik} name="customerPhone" label={t.customerPhone} required />
        <Field formik={formik} name="customerAddress" label={t.customerAddress} className="md:col-span-2" required />
        <Field formik={formik} name="expectedDeliveryDate" label={t.expectedDelivery} type="date" required />
        <div className="space-y-2">
          <Label>{t.status}</Label>
          <Select value={formik.values.status} onValueChange={(value) => formik.setFieldValue("status", value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {orderStatuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {statusLabels[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>{t.deliveryAgent}</Label>
          <Select value={formik.values.deliveryAgent} onValueChange={(value) => formik.setFieldValue("deliveryAgent", value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {agents.map((agent) => (
                <SelectItem key={agent.id} value={agent.id}>
                  {localizeDemoValue(agent.name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError formik={formik} name="deliveryAgent" />
        </div>
        <div className="space-y-2">
          <Label>{t.paymentType}</Label>
          <Select value={formik.values.paymentType} onValueChange={(value) => formik.setFieldValue("paymentType", value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {paymentTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {paymentTypeLabels[type.value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Field formik={formik} name="totalAmount" label={t.totalAmount} type="number" min="0" required />
        <Field formik={formik} name="paidAmount" label={t.paidAmount} type="number" min="0" required />
        <div className="flex items-center justify-between rounded-md border p-3">
          <Label htmlFor="inspectionAllowed">{t.inspectionAllowed}</Label>
          <Switch
            id="inspectionAllowed"
            checked={formik.values.inspectionAllowed}
            onCheckedChange={(checked) => formik.setFieldValue("inspectionAllowed", checked)}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="notes">{t.notes}</Label>
          <Textarea
            id="notes"
            name="notes"
            placeholder={t.notesPlaceholder}
            value={formik.values.notes}
            onChange={formik.handleChange}
          />
        </div>
      </div>
      <Button type="submit" disabled={formik.isSubmitting} className="w-fit">
        <PackagePlus className="h-4 w-4" />
        {formik.isSubmitting ? t.creating : t.createOrder}
      </Button>
    </form>
  );
  const trackingContent = (
    <div className="space-y-3">
      {created ? (
        <>
          <div className="rounded-md border bg-muted p-3 text-sm" dir="ltr">
            {trackingUrl}
          </div>
          <Button variant="outline" className="w-full" onClick={() => navigator.clipboard.writeText(trackingUrl)}>
            <Copy className="h-4 w-4" />
            {t.copyLink}
          </Button>
          <Button className="w-full" onClick={() => router.push(`/orders/${created.id}`)}>
            {t.openOrder}
          </Button>
        </>
      ) : (
        <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
          {t.noOrderCreated}
        </div>
      )}
    </div>
  );

  if (variant === "modal") {
    return (
      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div>{formContent}</div>
        <aside className="h-fit rounded-md border p-4">
          <h3 className="font-semibold">{t.trackingLink}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{t.trackingLinkDescription}</p>
          <div className="mt-4">{trackingContent}</div>
        </aside>
      </div>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <Card>
        <CardHeader>
          <CardTitle>{t.createOrderTitle}</CardTitle>
          <CardDescription>{t.createOrderDescription}</CardDescription>
        </CardHeader>
        <CardContent>{formContent}</CardContent>
      </Card>
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>{t.trackingLink}</CardTitle>
          <CardDescription>{t.trackingLinkDescription}</CardDescription>
        </CardHeader>
        <CardContent>{trackingContent}</CardContent>
      </Card>
    </div>
  );
}

function Field({
  label,
  className,
  formik,
  name,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  formik: FormikProps<OrderFormValues>;
  label: string;
  name: keyof OrderFormValues;
}) {
  return (
    <div className={className}>
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        className="mt-2"
        {...props}
        value={String(formik.values[name])}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
      />
      <FieldError formik={formik} name={name} />
    </div>
  );
}

function FieldError({ formik, name }: { formik: FormikProps<OrderFormValues>; name: keyof OrderFormValues }) {
  const touched = formik.touched[name];
  const error = formik.errors[name];

  if (!touched || !error) {
    return null;
  }

  return <p className="mt-1 text-xs text-red-600">{String(error)}</p>;
}
