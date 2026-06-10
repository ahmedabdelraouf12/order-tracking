"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { localizeDemoValue, statusLabels, translations } from "@/lib/i18n";
import type { DeliveryAgent, Order, OrderStatus } from "@/lib/types";
import { orderStatuses } from "@/lib/constants";

const colors = ["#2563eb", "#0891b2", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6", "#f97316"];

export function DashboardCharts({ orders, agents }: { orders: Order[]; agents: DeliveryAgent[] }) {
  const t = translations;
  const days = [t.saturday, t.sunday, t.monday, t.tuesday, t.wednesday, t.thursday, t.friday];
  const shipments = days.map((day, index) => ({
    day,
    orders: Math.max(2, orders.filter((order) => new Date(order.createdAt).getDay() === index).length + index)
  }));

  const statusDistribution = orderStatuses
    .map((status: OrderStatus) => ({
      name: statusLabels[status],
      value: orders.filter((order) => order.status === status).length
    }))
    .filter((item) => item.value > 0);

  const agentPerformance = agents.map((agent) => ({
    name: localizeDemoValue(agent.name).split(" ")[0],
    delivered: orders.filter((order) => order.deliveryAgent?.id === agent.id && order.status === orderStatuses[5]).length,
    returned: orders.filter((order) => order.deliveryAgent?.id === agent.id && order.status === orderStatuses[6]).length
  }));

  const collections = shipments.map((item, index) => ({
    day: item.day,
    cash: orders.reduce((sum, order) => sum + order.paidAmount / 7, 0) + index * 160
  }));

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <ChartCard title={t.dailyShipmentsChart}>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={shipments}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="orders" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title={t.statusDistributionChart}>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie data={statusDistribution} dataKey="value" nameKey="name" innerRadius={58} outerRadius={96} paddingAngle={3}>
              {statusDistribution.map((_, index) => (
                <Cell key={index} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title={t.agentPerformanceChart}>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={agentPerformance}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="delivered" name={t.deliveredSeries} fill="#2563eb" radius={[6, 6, 0, 0]} />
            <Bar dataKey="returned" name={t.returnedSeries} fill="#ef4444" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title={t.weeklyCollectionsChart}>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={collections}>
            <defs>
              <linearGradient id="cash" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Area type="monotone" dataKey="cash" stroke="#2563eb" fill="url(#cash)" strokeWidth={3} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
