import type { Core } from '@strapi/strapi';

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensureSuperAdmin(strapi);
    await seedDeliveryData(strapi);
    await enablePublicApi(strapi);
  },
};

async function ensureSuperAdmin(strapi: Core.Strapi) {
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@icloud.com';
  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
  const existingUser = await strapi.db.query('admin::user').findOne({ where: { email } });

  if (existingUser) {
    return;
  }

  const superAdminRole = await strapi.db
    .query('admin::role')
    .findOne({ where: { code: 'strapi-super-admin' } });

  if (!superAdminRole) {
    strapi.log.warn('Super Admin role was not found. Skipping admin seed.');
    return;
  }

  const hashedPassword = await strapi.service('admin::auth').hashPassword(password);

  await strapi.db.query('admin::user').create({
    data: {
      firstname: 'Super',
      lastname: 'Admin',
      email,
      password: hashedPassword,
      isActive: true,
      roles: [superAdminRole.id],
    },
  });

  strapi.log.info(`Seeded Strapi Super Admin: ${email}`);
}

async function seedDeliveryData(strapi: Core.Strapi) {
  const agentCount = await strapi.db.query('api::delivery-agent.delivery-agent').count();

  if (agentCount > 0) {
    return;
  }

  const agents = [];

  for (const agent of seedAgents) {
    agents.push(
      await strapi.documents('api::delivery-agent.delivery-agent').create({
        data: agent,
      })
    );
  }

  for (const order of seedOrders) {
    const deliveryAgent = agents[order.agentIndex];
    const { agentIndex, ...data } = order;

    await strapi.documents('api::order.order').create({
      data: {
        ...data,
        deliveryAgent: deliveryAgent.documentId,
      },
    });
  }

  strapi.log.info('Seeded delivery agents and orders.');
}

async function enablePublicApi(strapi: Core.Strapi) {
  const publicRole = await strapi.db
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' } });

  if (!publicRole) {
    return;
  }

  const actions = [
    'api::delivery-agent.delivery-agent.find',
    'api::delivery-agent.delivery-agent.findOne',
    'api::delivery-agent.delivery-agent.create',
    'api::delivery-agent.delivery-agent.update',
    'api::order.order.find',
    'api::order.order.findOne',
    'api::order.order.create',
    'api::order.order.update',
  ];

  for (const action of actions) {
    const exists = await strapi.db.query('plugin::users-permissions.permission').findOne({
      where: { action, role: publicRole.id },
    });

    if (!exists) {
      await strapi.db.query('plugin::users-permissions.permission').create({
        data: {
          action,
          role: publicRole.id,
        },
      });
    }
  }
}

const seedAgents = [
  { name: 'Ahmed Salem', phone: '01000000001', area: 'New Cairo', active: true },
  { name: 'Mahmoud Ali', phone: '01000000002', area: 'Nasr City', active: true },
  { name: 'Sara Hassan', phone: '01000000003', area: 'Maadi', active: true },
];

const seedOrders = [
  {
    agentIndex: 0,
    orderNumber: 'ORD-1001',
    customerName: 'Mona Ibrahim',
    customerPhone: '01111111111',
    customerAddress: 'Fifth Settlement, 90 Street',
    storeName: 'Blue Store',
    status: 'Delivered',
    expectedDeliveryDate: '2026-06-06',
    paymentType: 'cash',
    totalAmount: 1350,
    paidAmount: 1350,
    remainingAmount: 0,
    inspectionAllowed: true,
    trackingCode: 'TRK-DEMO-1001',
    notes: 'Delivered successfully.',
  },
  {
    agentIndex: 1,
    orderNumber: 'ORD-1002',
    customerName: 'Karim Nasser',
    customerPhone: '01222222222',
    customerAddress: 'Nasr City, Abbas El Akkad',
    storeName: 'Tech Corner',
    status: 'On the way',
    expectedDeliveryDate: '2026-06-05',
    paymentType: 'deposit',
    totalAmount: 2400,
    paidAmount: 700,
    remainingAmount: 1700,
    inspectionAllowed: false,
    trackingCode: 'TRK-DEMO-1002',
    notes: 'Customer is available after 5 PM.',
  },
  {
    agentIndex: 2,
    orderNumber: 'ORD-1003',
    customerName: 'Heba Adel',
    customerPhone: '01033333333',
    customerAddress: 'Maadi, El Nasr Street',
    storeName: 'Home Basics',
    status: 'Returned',
    expectedDeliveryDate: '2026-06-03',
    paymentType: 'prepaid',
    totalAmount: 890,
    paidAmount: 890,
    remainingAmount: 0,
    inspectionAllowed: true,
    trackingCode: 'TRK-DEMO-1003',
    notes: 'Order returned to warehouse.',
  },
  {
    agentIndex: 0,
    orderNumber: 'ORD-1004',
    customerName: 'Omar Khaled',
    customerPhone: '01544444444',
    customerAddress: 'El Shorouk, Third District',
    storeName: 'Blue Store',
    status: 'Preparing',
    expectedDeliveryDate: '2026-06-07',
    paymentType: 'cash',
    totalAmount: 560,
    paidAmount: 0,
    remainingAmount: 560,
    inspectionAllowed: true,
    trackingCode: 'TRK-DEMO-1004',
  },
] as const;
