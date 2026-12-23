// Artigos e preços aceites nas encomendas. Têm de coincidir com apps/frontend/lib/products.js:
// `pnpm --filter masterfork-server test` falha se um lado mudar sem o outro.
const beer = (id, name, packs) =>
  packs.map(([size, volume, price]) => ({
    id: `masterbeer-${id}-${size}`,
    name: `Masterbeer ${name}, Pack de ${size} (${volume} cl)`,
    price,
    image: `/shop/${id}.png`,
  }));

const catalog = [
  ...beer('loira', 'Loira', [[4, 33, 13.9], [6, 50, 26.9], [12, 33, 33.9]]),
  ...beer('ruiva', 'Ruiva', [[4, 33, 14.9], [12, 33, 35.9]]),
  ...beer('preta', 'Preta', [[4, 33, 13.9], [12, 33, 33.9]]),
  ...beer('ipa', 'IPA', [[4, 33, 14.9], [12, 33, 37.9]]),
  ...beer('cidra', 'Cidra', [[4, 33, 13.9], [12, 33, 33.9]]),
  { id: 'masterbeer-pack-degustacao', name: 'Pack Degustação', price: 14.9, image: '/shop/pack-degustacao.png' },
  { id: 'masterbeer-pack-premium', name: 'Pack Premium Masterbeer', price: 19.9, image: '/shop/pack-premium.png' },
  { id: 'masterbeer-pack-copos', name: 'Pack de Copos Masterbeer', price: 11.9, image: '/shop/pack-de-copos.png' },
  { id: 'masterbeer-sacarolhas', name: 'Sacarolhas Masterfork', price: 6.5, image: '/shop/sacarolhas-masterfork.png' },
];

const byId = new Map(catalog.map((item) => [item.id, item]));

/**
 * Calcula a encomenda só a partir do id e da quantidade de cada linha.
 * Nomes, preços e totais enviados pelo browser são ignorados.
 */
const priceItems = (rawItems) => {
  const errors = [];
  let cents = 0;
  const items = [];

  rawItems.forEach((raw) => {
    const product = byId.get(raw?.id);
    const qty = Number(raw?.qty);
    if (!product) {
      errors.push('A encomenda tem um produto que já não está à venda. Volte à loja e adicione-o de novo.');
      return;
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 999) {
      errors.push(`A quantidade de "${product.name}" é inválida.`);
      return;
    }
    const lineCents = Math.round(product.price * 100) * qty;
    cents += lineCents;
    items.push({ ...product, qty, lineTotal: lineCents / 100 });
  });

  return { errors, items, total: cents / 100 };
};

module.exports = { catalog, priceItems };
