import type { DeliveryAgent, Order, OrderInput } from "@/lib/types";

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL;
const STRAPI_TOKEN = process.env.NEXT_PUBLIC_STRAPI_API_TOKEN;

function isConfigured() {
  return Boolean(STRAPI_URL);
}

async function strapiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  if (!STRAPI_URL) {
    throw new Error("Strapi is not configured.");
  }

  const response = await fetch(`${STRAPI_URL.replace(/\/$/, "")}/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(STRAPI_TOKEN ? { Authorization: `Bearer ${STRAPI_TOKEN}` } : {}),
      ...init?.headers
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Strapi request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

type StrapiEntity = {
  id: number;
  documentId?: string;
  attributes?: Record<string, unknown>;
  [key: string]: unknown;
};

function fromStrapiEntity<T extends StrapiEntity>(entity: T) {
  let normalized = entity.attributes
    ? { id: String(entity.id), ...entity.attributes }
    : { ...entity, id: entity.documentId || String(entity.id) };

  if ("issueImages" in normalized && !Array.isArray(normalized.issueImages)) {
    normalized = { ...normalized, issueImages: [] };
  }

  if ("deliveryAgent" in normalized && normalized.deliveryAgent && typeof normalized.deliveryAgent === "object") {
    const deliveryAgent = normalized.deliveryAgent as StrapiEntity;
    normalized = {
      ...normalized,
      deliveryAgent: {
        ...deliveryAgent,
        id: deliveryAgent.documentId || String(deliveryAgent.id)
      }
    };
  }

  return normalized;
}

function toAgentPayload(input: Omit<DeliveryAgent, "id"> | Partial<Omit<DeliveryAgent, "id">>) {
  return input;
}

function toOrderPayload(input: Partial<Order | OrderInput> & { trackingCode?: string }) {
  const { id, deliveryAgent, issueImages, createdAt, updatedAt, ...payload } = input as Partial<Order> & {
    trackingCode?: string;
  };

  return {
    ...payload,
    ...(deliveryAgent?.id ? { deliveryAgent: deliveryAgent.id } : {}),
    ...(Array.isArray(issueImages) && issueImages.every((image) => typeof image === "number") ? { issueImages } : {})
  };
}

export const strapiApi = {
  isConfigured,
  async getOrders() {
    const data = await strapiFetch<{ data: StrapiEntity[] }>(
      "/orders?populate[deliveryAgent]=true&populate[issueImages]=true&sort=createdAt:desc"
    );
    return data.data.map(fromStrapiEntity) as Order[];
  },
  async getAgents() {
    const data = await strapiFetch<{ data: StrapiEntity[] }>("/delivery-agents?sort=name:asc");
    return data.data.map(fromStrapiEntity) as DeliveryAgent[];
  },
  async createAgent(input: Omit<DeliveryAgent, "id">) {
    const data = await strapiFetch<{ data: StrapiEntity }>("/delivery-agents", {
      method: "POST",
      body: JSON.stringify({ data: toAgentPayload(input) })
    });
    return fromStrapiEntity(data.data) as DeliveryAgent;
  },
  async updateAgent(id: string, patch: Partial<Omit<DeliveryAgent, "id">>) {
    const data = await strapiFetch<{ data: StrapiEntity }>(`/delivery-agents/${id}`, {
      method: "PUT",
      body: JSON.stringify({ data: toAgentPayload(patch) })
    });
    return fromStrapiEntity(data.data) as DeliveryAgent;
  },
  async createOrder(input: OrderInput & { trackingCode: string }) {
    const data = await strapiFetch<{ data: StrapiEntity }>("/orders", {
      method: "POST",
      body: JSON.stringify({ data: toOrderPayload(input) })
    });
    return fromStrapiEntity(data.data) as Order;
  },
  async updateOrder(id: string, patch: Partial<Order>) {
    const data = await strapiFetch<{ data: StrapiEntity }>(`/orders/${id}`, {
      method: "PUT",
      body: JSON.stringify({ data: toOrderPayload(patch) })
    });
    return fromStrapiEntity(data.data) as Order;
  }
};
