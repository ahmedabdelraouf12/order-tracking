# TrackSystem Shipping MVP

A Next.js App Router MVP for a modern Arabic RTL-friendly shipping and order tracking SaaS.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style primitives
- lucide-react
- Zustand
- Strapi-ready API helper layer
- motion.dev animations
- Dark and light mode
- Recharts dashboards

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment

Copy `.env.example` to `.env.local` and fill values as needed:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_STRAPI_URL=http://localhost:1337
NEXT_PUBLIC_STRAPI_API_TOKEN=
```

Do not commit secrets or private API tokens. For production, prefer secure server-side proxy routes for privileged Strapi access.

## MVP users

The login page uses a local role selector for MVP testing:

- Store Owner/Admin can create and manage all orders.
- Delivery Agent can view assigned orders and update delivery status, notes, rejection reason, and issue image names.
- Customers use public links under `/track/[trackingCode]`.

## Strapi collections

Create these collection types in Strapi:

### Order

- `orderNumber`: text, required
- `customerName`: text, required
- `customerPhone`: text, required
- `customerAddress`: text, required
- `storeName`: text, required
- `status`: enumeration matching the Arabic statuses in `lib/constants.ts`
- `expectedDeliveryDate`: date
- `deliveryAgent`: relation to DeliveryAgent
- `paymentType`: enumeration: `prepaid`, `cash`, `deposit`
- `totalAmount`: decimal
- `paidAmount`: decimal
- `remainingAmount`: decimal
- `inspectionAllowed`: boolean
- `trackingCode`: uid or text, unique
- `notes`: rich text or text
- `rejectionReason`: text
- `issueImages`: media, multiple

### DeliveryAgent

- `name`: text, required
- `phone`: text, required
- `area`: text
- `active`: boolean

### Roles and permissions

- Public: read only the tracking-safe order fields by `trackingCode`.
- Store Owner/Admin: create, read, update orders and manage agents.
- Delivery Agent: read/update only orders assigned to their user or agent relation.

## Notes

When Strapi is not configured, the frontend uses mock data from `lib/mock-data.ts` and persists local changes with Zustand.
