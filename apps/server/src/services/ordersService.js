const { Prisma } = require('@prisma/client');
const prisma = require('../prisma');
const { priceItems } = require('../catalog');

const text = (value) => (typeof value === 'string' ? value.trim() : '');
const hasItems = (data) => Array.isArray(data.items) && data.items.length > 0;

// Validação do formulário do frontend
const validateOrder = (data) => {
  const errors = [];

  if (!text(data.name)) {
    errors.push('O nome do responsável é obrigatório.');
  }

  if (!text(data.email).includes('@')) {
    errors.push('O email é inválido.');
  }

  if (hasItems(data)) {
    errors.push(...priceItems(data.items).errors);
  }

  return errors;
};

// Criação no banco via Prisma
const createOrder = async (data, userId) => {
  const payload = {
    userId,
    name: text(data.name),
    // Opcional no formulário: quem compra a título particular fica sem estabelecimento
    business: text(data.business),
    email: text(data.email),
    services: text(data.services) || 'Loja Online',
    message: data.message || null,
    cartSummary: data.cartSummary || null,
  };

  if (hasItems(data)) {
    const { items, total } = priceItems(data.items);
    payload.items = items;
    payload.total = new Prisma.Decimal(total.toFixed(2));
  }

  const created = await prisma.order.create({ data: payload });
  return created;
};

// Listagem: só as encomendas do próprio cliente. Todas, só em /admin/orders.
const listOrders = async (userId) => {
  if (!userId) throw new Error('listOrders precisa do identificador do cliente');
  const list = await prisma.order.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  return list;
};

module.exports = { validateOrder, createOrder, listOrders };
