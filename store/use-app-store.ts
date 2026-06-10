"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { strapiApi } from "@/lib/strapi";
import { generateTrackingCode } from "@/lib/utils";
import { mockAgents, mockOrders } from "@/lib/mock-data";
import type { AuthUser, DeliveryAgent, Order, OrderInput, OrderStatus, UserRole } from "@/lib/types";

type AppState = {
  user: AuthUser | null;
  orders: Order[];
  agents: DeliveryAgent[];
  loading: boolean;
  loaded: boolean;
  backendError: string | null;
  statusFilter: "all" | OrderStatus;
  query: string;
  hydrateFromBackend: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  login: (role: UserRole, agentId?: string) => void;
  logout: () => void;
  setStatusFilter: (status: "all" | OrderStatus) => void;
  setQuery: (query: string) => void;
  createAgent: (input: Omit<DeliveryAgent, "id">) => Promise<DeliveryAgent>;
  updateAgent: (id: string, patch: Partial<Omit<DeliveryAgent, "id">>) => Promise<void>;
  createOrder: (input: OrderInput) => Promise<Order>;
  updateOrder: (id: string, patch: Partial<Order>) => Promise<void>;
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: { id: "admin-1", name: "Store Owner", role: "admin" },
      orders: mockOrders,
      agents: mockAgents,
      loading: false,
      loaded: false,
      backendError: null,
      statusFilter: "all",
      query: "",
      hydrateFromBackend: async () => {
        if (!strapiApi.isConfigured() || get().loading) {
          return;
        }

        set({ loading: true, backendError: null });

        try {
          const [agents, orders] = await Promise.all([strapiApi.getAgents(), strapiApi.getOrders()]);
          set({ agents, orders, loaded: true, loading: false, backendError: null });
        } catch (error) {
          set({
            loading: false,
            loaded: true,
            backendError: error instanceof Error ? error.message : "Backend sync failed."
          });
        }
      },
      refreshOrders: async () => {
        if (!strapiApi.isConfigured()) {
          return;
        }

        const orders = await strapiApi.getOrders();
        set({ orders, backendError: null });
      },
      login: (role, agentId) => {
        const agent = get().agents.find((item) => item.id === agentId) || get().agents[0];
        set({
          user:
            role === "admin"
              ? { id: "admin-1", name: "Store Owner", role }
              : { id: agent.id, name: agent.name, role, agentId: agent.id }
        });
      },
      logout: () => set({ user: null }),
      setStatusFilter: (statusFilter) => set({ statusFilter }),
      setQuery: (query) => set({ query }),
      createAgent: async (input) => {
        const agent = strapiApi.isConfigured()
          ? await strapiApi.createAgent(input)
          : {
              ...input,
              id: crypto.randomUUID()
            };

        set({ agents: [agent, ...get().agents] });
        return agent;
      },
      updateAgent: async (id, patch) => {
        const updatedFromBackend = strapiApi.isConfigured() ? await strapiApi.updateAgent(id, patch) : null;
        const nextAgents = get().agents.map((agent) =>
          agent.id === id ? { ...agent, ...patch, ...(updatedFromBackend || {}) } : agent
        );
        const updatedAgent = nextAgents.find((agent) => agent.id === id);
        const currentUser = get().user;
        set({
          agents: nextAgents,
          orders: get().orders.map((order) =>
            order.deliveryAgent?.id === id && updatedAgent ? { ...order, deliveryAgent: updatedAgent } : order
          ),
          user: currentUser?.agentId === id && updatedAgent ? { ...currentUser, name: updatedAgent.name } : currentUser
        });
      },
      createOrder: async (input) => {
        const now = new Date().toISOString();
        const optimisticOrder: Order = {
          ...input,
          id: crypto.randomUUID(),
          trackingCode: generateTrackingCode(),
          createdAt: now,
          updatedAt: now
        };

        const order = strapiApi.isConfigured()
          ? await strapiApi.createOrder(optimisticOrder)
          : optimisticOrder;

        set({ orders: [order, ...get().orders] });
        return order;
      },
      updateOrder: async (id, patch) => {
        const updatedFromBackend = strapiApi.isConfigured() ? await strapiApi.updateOrder(id, patch) : null;

        set({
          orders: get().orders.map((order) =>
            order.id === id
              ? { ...order, ...patch, ...(updatedFromBackend || {}), updatedAt: new Date().toISOString() }
              : order
          )
        });
      }
    }),
    {
      name: "shipping-track-system-en",
      partialize: (state) => ({
        user: state.user,
        statusFilter: state.statusFilter,
        query: state.query
      })
    }
  )
);
