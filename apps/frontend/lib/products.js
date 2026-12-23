// Preços de masterfork.pt/loja, confirmados em 23 de dezembro de 2026.
const packs = (four, twelve, ...others) => [
  { id: '4', label: 'Pack de 4 (33 cl)', price: four },
  ...others,
  { id: '12', label: 'Pack de 12 (33 cl)', price: twelve },
];

export const products = [
  {
    id: 'masterbeer-loira', name: 'Masterbeer Loira', short: 'Loira', image: '/shop/loira.png', bottle: '/garrafas/loira.webp', color: '#f2b91d',
    description: 'Suave, com notas florais e citrinas.',
    packs: packs(13.9, 33.9, { id: '6', label: 'Pack de 6 (50 cl)', price: 26.9 }),
  },
  {
    id: 'masterbeer-ruiva', name: 'Masterbeer Ruiva', short: 'Ruiva', image: '/shop/ruiva.png', bottle: '/garrafas/ruiva.webp', color: '#a4262f',
    description: 'Caramelizada, com uma leve especiaria.',
    packs: packs(14.9, 35.9),
  },
  {
    id: 'masterbeer-preta', name: 'Masterbeer Preta', short: 'Preta', image: '/shop/preta.png', bottle: '/garrafas/preta.webp', color: '#26306b',
    description: 'Encorpada, de maltes torrados e final persistente.',
    packs: packs(13.9, 33.9),
  },
  {
    id: 'masterbeer-ipa', name: 'Masterbeer IPA', short: 'IPA', image: '/shop/ipa.png', bottle: '/garrafas/ipa.webp', color: '#1f7089',
    description: 'Lúpulo intenso.',
    packs: packs(14.9, 37.9),
  },
  {
    id: 'masterbeer-cidra', name: 'Masterbeer Cidra', short: 'Cidra', image: '/shop/cidra.png', bottle: '/garrafas/cidra.webp', color: '#3f7430',
    description: 'Leve e equilibrada.',
    packs: packs(13.9, 33.9),
  },
  { id: 'masterbeer-pack-degustacao', name: 'Pack Degustação', price: 14.9, image: '/shop/pack-degustacao.png', description: 'Loira, Preta, IPA e Ruiva, uma garrafa de 33\u00a0cl de cada.' },
  { id: 'masterbeer-pack-premium', name: 'Pack Premium Masterbeer', price: 19.9, image: '/shop/pack-premium.png', description: 'As quatro cervejas em 33\u00a0cl e mais uma Loira de 50\u00a0cl.' },
  { id: 'masterbeer-pack-copos', name: 'Pack de Copos Masterbeer', price: 11.9, image: '/shop/pack-de-copos.png', description: 'Dois copos de pé alto personalizados.' },
  { id: 'masterbeer-sacarolhas', name: 'Sacarolhas Masterfork', price: 6.5, image: '/shop/sacarolhas-masterfork.png', description: 'Para o serviço de vinhos à mesa.' },
];

export const beers = products.filter((p) => p.packs);

/** Tudo o que se pode pôr no carrinho: cada pack de cerveja é um artigo próprio. */
const items = products.flatMap((p) =>
  p.packs
    ? p.packs.map((pack) => ({ id: `${p.id}-${pack.id}`, name: p.name, detail: pack.label, price: pack.price, image: p.image }))
    : [{ id: p.id, name: p.name, price: p.price, image: p.image }]
);

export const findItem = (id) => items.find((item) => item.id === id);

// Cada produto tem uma segunda fotografia, em contexto: "loira.png" e "loira-wb.png"
export const contextPhoto = (image) => image.replace(/(\.[a-z0-9]+)$/i, '-wb$1');

export const formatPrice = (value) => `${value.toFixed(2).replace('.', ',')} €`;
