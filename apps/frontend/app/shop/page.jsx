"use client";
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import BeerShelf from '../../components/BeerShelf';
import Select from '../../components/Select';
import { products, findItem, contextPhoto, formatPrice } from '../../lib/products';

const categories = [
  { id: 'todas', label: 'Tudo' },
  { id: 'cerveja', label: 'Cervejas' },
  { id: 'pack', label: 'Packs variados' },
  { id: 'acessorio', label: 'Acessórios' },
];

const categoryOf = (p) => {
  if (p.id.includes('sacarolhas')) return 'acessorio';
  if (p.id.includes('-pack-')) return 'pack';
  return 'cerveja';
};

function Quantity({ name, qty, onAdd, onRemove }) {
  const button = 'flex h-11 w-11 items-center justify-center rounded text-2xl font-semibold leading-none transition-colors';
  if (qty === 0) {
    return (
      <button type="button" className="btn btn-primary !min-h-11 !px-4" onClick={onAdd} aria-label={`Adicionar ${name}`}>
        Adicionar
      </button>
    );
  }
  return (
    <div className="flex items-center gap-1">
      <button type="button" className={`${button} bg-cinza hover:bg-cinza-linha`} onClick={onRemove} aria-label={`Retirar um: ${name}`}>
        −
      </button>
      <span className="min-w-[2ch] text-center font-semibold tabular-nums" aria-live="polite">{qty}</span>
      <button type="button" className={`${button} bg-laranja hover:bg-laranja-claro`} onClick={onAdd} aria-label={`Juntar mais um: ${name}`}>
        +
      </button>
    </div>
  );
}

function ProductCard({ p, cart, add, dec, priority }) {
  const [packId, setPackId] = React.useState(p.packs?.[0].id);
  const item = findItem(p.packs ? `${p.id}-${packId}` : p.id);
  const itemName = item.detail ? `${item.name}, ${item.detail}` : item.name;
  return (
    <article className="flex h-full flex-col">
      <div className="group relative aspect-square overflow-hidden bg-cinza" style={{ backgroundColor: p.color }}>
        {p.bottle ? (
          <Image src={p.bottle} alt={p.name} width={256} height={904} sizes="120px" className="absolute left-1/2 top-[4%] h-[92%] w-auto max-w-none -translate-x-1/2 drop-shadow-[0_10px_14px_rgba(0,0,0,0.3)]" />
        ) : (
          <Image src={p.image} alt={p.name} fill priority={priority} sizes="(max-width: 640px) 100vw, 300px" className="object-cover mix-blend-multiply" />
        )}
        <Image
          src={contextPhoto(p.image)}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, 300px"
          className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
        />
      </div>
      <h2 className="mt-4 text-2xl">{p.name}</h2>
      <div className="flex flex-1 flex-col justify-between gap-4 pt-1">
        <p className="leading-snug text-tinta-suave">{p.description}</p>
        <div className="space-y-4">
          {p.packs && (
            <div>
              <span id={`${p.id}-pack-label`} className="sr-only">Pack de {p.name}</span>
              <Select
                id={`${p.id}-pack`}
                labelId={`${p.id}-pack-label`}
                options={p.packs.map((pack) => ({ value: pack.id, label: pack.label, note: formatPrice(pack.price) }))}
                value={packId}
                onChange={setPackId}
              />
            </div>
          )}
          <div className="flex min-h-11 items-center justify-between gap-3">
            <span className="text-2xl font-semibold tabular-nums" aria-live="polite">{formatPrice(item.price)}</span>
            <Quantity name={itemName} qty={cart[item.id] || 0} onAdd={() => add(item.id)} onRemove={() => dec(item.id)} />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ShopPage() {
  const [cart, setCart] = React.useState({});
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState('todas');
  const [minPrice, setMinPrice] = React.useState('');
  const [maxPrice, setMaxPrice] = React.useState('');

  const add = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const dec = (id) =>
    setCart((c) => {
      const next = { ...c };
      if (!next[id]) return next;
      next[id] = Math.max(0, next[id] - 1);
      if (next[id] === 0) delete next[id];
      return next;
    });
  const removeItem = (id) =>
    setCart((c) => {
      const n = { ...c };
      delete n[id];
      return n;
    });

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => {
      const item = findItem(id);
      return item ? { ...item, qty, lineTotal: +(item.price * qty).toFixed(2) } : null;
    })
    .filter(Boolean);

  const total = cartItems.reduce((acc, it) => acc + it.lineTotal, 0);

  const cartDataParam = cartItems.length
    ? encodeURIComponent(
        JSON.stringify(
          cartItems.map(({ id, qty }) => ({ id, qty }))
        )
      )
    : '';

  const ordersLink = cartItems.length
    ? `/orders?items=${cartDataParam}`
    : '/orders';

  const filtered = products.filter((p) => {
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    const matchesCategory = category === 'todas' || categoryOf(p) === category;
    const min = parseFloat(minPrice);
    const max = parseFloat(maxPrice);
    const prices = p.packs ? p.packs.map((pack) => pack.price) : [p.price];
    const matchesPrice = prices.some((price) => (Number.isNaN(min) || price >= min) && (Number.isNaN(max) || price <= max));
    return matchesQuery && matchesCategory && matchesPrice;
  });

  const itemCount = cartItems.reduce((n, it) => n + it.qty, 0);
  const clearFilters = () => {
    setQuery('');
    setCategory('todas');
    setMinPrice('');
    setMaxPrice('');
  };

  return (
    <>
      <BeerShelf top onAdd={add} />
      <div className="page">
      <header className="space-y-5">
        <h1 className="page-title">Loja Masterbeer</h1>
        <p className="lead">Cervejas artesanais em packs de 4 ou de 12, packs variados para oferecer e o que precisa para as servir.</p>
      </header>

      <section className="mt-10 flex flex-wrap items-end gap-x-8 gap-y-5" aria-label="Procurar e filtrar produtos">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Categoria">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`min-h-12 rounded-full px-5 font-semibold transition-colors ${
                category === c.id ? 'bg-tinta text-white' : 'bg-cinza hover:bg-cinza-linha'
              }`}
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <label className="flex min-w-[220px] flex-1 flex-col gap-1">
          <span className="field-label">Procurar</span>
          <input id="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="field !py-2" />
        </label>
        <div className="flex gap-3">
          <label className="flex w-28 flex-col gap-1">
            <span className="field-label">Preço de (€)</span>
            <input type="number" min="0" step="0.5" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="field !py-2" />
          </label>
          <label className="flex w-28 flex-col gap-1">
            <span className="field-label">até (€)</span>
            <input type="number" min="0" step="0.5" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="field !py-2" />
          </label>
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="grid content-start gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3" aria-label="Lista de produtos">
          {filtered.length === 0 && (
            <div className="col-span-full space-y-4">
              <p className="text-xl">Nenhum produto corresponde a estes filtros.</p>
              <button type="button" className="btn btn-secondary" onClick={clearFilters}>Limpar filtros</button>
            </div>
          )}
          {filtered.map((p, index) => (
            <ProductCard key={p.id} p={p} cart={cart} add={add} dec={dec} priority={index < 3} />
          ))}
        </section>

        <aside id="cart" aria-label="Carrinho de compras" className="panel h-fit scroll-mt-28 !p-6 lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
          <h2 className="text-3xl">Carrinho</h2>
          {cartItems.length === 0 ? (
            <p className="mt-3 text-tinta-suave">Ainda está vazio. Adicione uma cerveja ou um pack para começar.</p>
          ) : (
            <ul className="mt-5 space-y-5">
              {cartItems.map((it) => (
                <li key={it.id} className="space-y-2">
                  <div className="flex justify-between gap-3 leading-snug">
                    <span>
                      <strong>{it.name}</strong>
                      {it.detail && <span className="block text-base text-tinta-suave">{it.detail}</span>}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums">{formatPrice(it.lineTotal)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <Quantity name={it.detail ? `${it.name}, ${it.detail}` : it.name} qty={it.qty} onAdd={() => add(it.id)} onRemove={() => dec(it.id)} />
                    <button type="button" className="py-2 text-base underline underline-offset-4 hover:text-erro" onClick={() => removeItem(it.id)}>
                      Remover
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6 flex items-baseline justify-between border-t-2 border-tinta pt-4">
            <span>Total</span>
            <strong className="text-2xl font-semibold tabular-nums">{formatPrice(total)}</strong>
          </div>
          {cartItems.length === 0 ? (
            <button className="btn mt-5 w-full bg-cinza-linha" type="button" disabled>Finalizar encomenda</button>
          ) : (
            <Link href={ordersLink} className="btn btn-primary mt-5 w-full">Finalizar encomenda</Link>
          )}
        </aside>
      </div>

      {itemCount > 0 && (
        <a href="#cart" className="btn btn-primary fixed inset-x-5 bottom-5 z-40 ring-4 ring-white lg:hidden">
          Ver carrinho ({itemCount})
        </a>
      )}
    </div>
    </>
  );
}
