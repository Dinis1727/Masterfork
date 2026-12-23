const test = require('node:test');
const assert = require('node:assert/strict');

// Endereço inventado: estes testes validam os dados antes de chegar à base de dados
process.env.DATABASE_URL ||= 'postgresql://user:password@127.0.0.1:1/teste';
const { validateOrder } = require('../src/services/ordersService');

const order = { name: 'Ana', email: 'ana@exemplo.test' };
const item = { id: 'masterbeer-pack-premium', qty: 1 };

test('aceita uma encomenda normal', () => {
  assert.deepEqual(validateOrder({ ...order, items: [item], message: 'Entregar de manhã' }), []);
});

test('recusa textos e listas demasiado grandes', () => {
  assert.equal(validateOrder({ ...order, message: 'x'.repeat(2001) }).length, 1);
  assert.equal(validateOrder({ ...order, items: Array(51).fill(item) }).length, 1);
});
