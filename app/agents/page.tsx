"use client";

import { useState } from "react";
import { useFormik } from "formik";
import { Bike, CheckCircle2, Phone, Plus } from "lucide-react";
import { toast } from "sonner";
import * as Yup from "yup";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { orderStatuses } from "@/lib/constants";
import { localizeDemoValue, translations } from "@/lib/i18n";
import type { DeliveryAgent } from "@/lib/types";
import { useAppStore } from "@/store/use-app-store";

export default function AgentsPage() {
  const { agents, orders, createAgent, updateAgent } = useAppStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<DeliveryAgent | null>(null);
  const t = translations;
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: selectedAgent?.name || "",
      phone: selectedAgent?.phone || "",
      area: selectedAgent?.area || "",
      active: selectedAgent?.active ?? true
    },
    validationSchema: Yup.object({
      name: Yup.string().trim().required("Agent name is required"),
      phone: Yup.string()
        .trim()
        .matches(/^[0-9+\-\s]{8,20}$/, "Enter a valid phone number")
        .required("Agent phone is required"),
      area: Yup.string().trim().required("Coverage area is required")
    }),
    onSubmit: async (values) => {
      try {
        const agentData = {
          name: values.name.trim(),
          phone: values.phone.trim(),
          area: values.area.trim(),
          active: values.active
        };

        if (selectedAgent) {
          await updateAgent(selectedAgent.id, agentData);
          toast.success("Agent updated successfully");
        } else {
          await createAgent(agentData);
          toast.success("Agent created successfully");
        }

        setDialogOpen(false);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not save agent");
      }
    }
  });

  const openCreateDialog = () => {
    setSelectedAgent(null);
    setDialogOpen(true);
  };

  const openEditDialog = (agent: DeliveryAgent) => {
    setSelectedAgent(agent);
    setDialogOpen(true);
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{t.agentsIntro}</p>
            <h2 className="mt-1 text-2xl font-bold">{t.agents}</h2>
          </div>
          <Button onClick={openCreateDialog}>
            <Plus className="h-4 w-4" />
            {t.addNewAgent}
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {agents.map((agent) => {
            const assigned = orders.filter((order) => order.deliveryAgent?.id === agent.id);
            const delivered = assigned.filter((order) => order.status === orderStatuses[5]).length;
            return (
              <Card
                key={agent.id}
                role="button"
                tabIndex={0}
                className="cursor-pointer transition-colors hover:border-primary/60 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => openEditDialog(agent)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openEditDialog(agent);
                  }
                }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-primary">
                        <Bike className="h-5 w-5" />
                      </span>
                      <div>
                        <CardTitle className="text-base">{localizeDemoValue(agent.name)}</CardTitle>
                        <p className="text-sm text-muted-foreground">{localizeDemoValue(agent.area)}</p>
                      </div>
                    </div>
                    <Badge
                      className={
                        agent.active
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                          : "bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      }
                    >
                      {agent.active ? t.active : t.inactive}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground" dir="ltr">
                    <Phone className="h-4 w-4" />
                    {agent.phone}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-md bg-muted p-3">
                      <div className="text-xs text-muted-foreground">{t.assignedOrders}</div>
                      <div className="mt-1 text-lg font-bold">{assigned.length}</div>
                    </div>
                    <div className="rounded-md bg-muted p-3">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <CheckCircle2 className="h-3 w-3" />
                        {t.delivered}
                      </div>
                      <div className="mt-1 text-lg font-bold">{delivered}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedAgent ? t.editAgent : t.addNewAgent}</DialogTitle>
            <DialogDescription>
              {selectedAgent ? t.editAgentDescription : t.addAgentDescription}
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={formik.handleSubmit}>
            <div className="grid gap-2">
              <Label htmlFor="agent-name">{t.agentName}</Label>
              <Input
                id="agent-name"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.name && formik.errors.name && <p className="text-xs text-red-600">{formik.errors.name}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="agent-phone">{t.agentPhone}</Label>
              <Input
                id="agent-phone"
                name="phone"
                dir="ltr"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.phone && formik.errors.phone && <p className="text-xs text-red-600">{formik.errors.phone}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="agent-area">{t.agentArea}</Label>
              <Input
                id="agent-area"
                name="area"
                value={formik.values.area}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.area && formik.errors.area && <p className="text-xs text-red-600">{formik.errors.area}</p>}
            </div>
            <div className="flex items-center justify-between gap-4 rounded-md border border-border p-3">
              <div>
                <Label htmlFor="agent-active">{t.active}</Label>
                <p className="mt-1 text-xs text-muted-foreground">{formik.values.active ? t.active : t.inactive}</p>
              </div>
              <Switch
                id="agent-active"
                checked={formik.values.active}
                onCheckedChange={(checked) => formik.setFieldValue("active", checked)}
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={formik.isSubmitting}>
                {selectedAgent ? t.saveAgent : t.createAgent}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
