const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { catalog, priceItems } = require('../src/catalog');

test('os artigos e preços são os mesmos da loja', async () => {
  const file = path.join(__dirname, '../../frontend/lib/products.js');
  const shop = await import(`data:text/javascript,${encodeURIComponent(fs.readFileSync(file, 'utf8'))}`);
  const fromShop = shop.products.flatMap((p) =>
    (p.packs || [null]).map((pack) => {
      const item = shop.findItem(pack ? `${p.id}-${pack.id}` : p.id);
      return {
        id: item.id,
        name: item.detail ? `${item.name}, ${item.detail}` : item.name,
        price: item.price,
        image: item.image,
      };
    })
  );
  assert.deepEqual(catalog, fromShop);
});

test('calcula o total e ignora o preço enviado', () => {
  const { errors, items, total } = priceItems([
    { id: 'masterbeer-loira-6', qty: 2, price: 0.01, lineTotal: 0.02 },
    { id: 'masterbeer-preta-4', qty: 1, name: 'Outro nome' },
    { id: 'masterbeer-pack-premium', qty: 1 },
  ]);
  assert.deepEqual(errors, []);
  assert.equal(total, 87.6);
  assert.equal(items[0].lineTotal, 53.8);
  assert.equal(items[1].name, 'Masterbeer Preta, Pack de 4 (33 cl)');
});

test('recusa produtos desconhecidos e quantidades inválidas', () => {
  assert.equal(priceItems([{ id: 'masterbeer-loira', qty: 1 }]).errors.length, 1);
  assert.equal(priceItems([null]).errors.length, 1);
  for (const qty of [0, -1, 1.5, 1000, 'x', undefined]) {
    assert.equal(priceItems([{ id: 'masterbeer-loira-4', qty }]).errors.length, 1, String(qty));
  }
});
