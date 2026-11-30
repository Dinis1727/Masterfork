"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { products, price } from "../../lib/catalog";
import SelectField from "../../components/SelectField";

const categories = [
  { value: "todas", label: "Tudo" },
  { value: "cerveja", label: "Cervejas & cidra" },
  { value: "pack", label: "Packs" },
  { value: "acessorio", label: "Acessórios" },
];
const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function BagIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M5 7h14l1 14H4L5 7Z" />
      <path d="M8 8V6a4 4 0 0 1 8 0v2" />
    </svg>
  );
}
function Quantity({
  product,
  quantity,
  add,
  decrement,
  setQuantity,
  cart = false,
}) {
  const [draft, setDraft] = React.useState(String(quantity));
  React.useEffect(() => setDraft(String(quantity)), [quantity]);
  const commit = (input) => {
    const next = draft === "" ? 0 : Number(draft);
    if (!input.validity.badInput && Number.isSafeInteger(next) && next >= 0) {
      setQuantity(product.id, next);
      setDraft(String(next));
    } else setDraft(String(quantity));
  };
  return (
    <div
      className="mb-quantity"
      role="group"
      aria-label={`Quantidade de ${product.name}`}
    >
      <button
        type="button"
        disabled={!quantity}
        onClick={() => decrement(product.id)}
        aria-label={
          cart
            ? `Diminuir quantidade de ${product.name} no carrinho`
            : `Remover ${product.name}`
        }
      >
        −
      </button>
      <input
        type="number"
        min="0"
        step="1"
        inputMode="numeric"
        value={draft}
        aria-label={`Quantidade de ${product.name}${cart ? " no carrinho" : ""}`}
        onFocus={(event) => event.target.select()}
        onChange={(event) => {
          setDraft(event.target.value);
          const next = Number(event.target.value);
          if (
            event.target.value !== "" &&
            Number.isSafeInteger(next) &&
            next >= 0
          )
            setQuantity(product.id, next);
        }}
        onBlur={(event) => commit(event.currentTarget)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit(event.currentTarget);
          }
        }}
      />
      <button
        type="button"
        onClick={() => add(product.id)}
        aria-label={
          cart
            ? `Aumentar quantidade de ${product.name} no carrinho`
            : `Adicionar ${product.name}`
        }
      >
        +
      </button>
    </div>
  );
}

export default function ShopPage() {
  const [cart, setCart] = React.useState({});
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("todas");
  const [minPrice, setMinPrice] = React.useState("");
  const [maxPrice, setMaxPrice] = React.useState("");
  const [styleFilter, setStyleFilter] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState("featured");
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const filterButton = React.useRef(null);
  const [mobileCartHidden, setMobileCartHidden] = React.useState(false);
  React.useEffect(() => {
    const cartElement = document.getElementById("cart");
    const footer = document.querySelector(".mf-footer");
    let cartInView = false;
    let footerInView = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === cartElement) cartInView = entry.isIntersecting;
        if (entry.target === footer) footerInView = entry.isIntersecting;
      });
      setMobileCartHidden(cartInView || footerInView);
    });
    if (cartElement) observer.observe(cartElement);
    if (footer) observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  const add = (id) =>
    setCart((current) => ({ ...current, [id]: (current[id] || 0) + 1 }));
  const setQuantity = (id, quantity) => {
    if (!Number.isSafeInteger(quantity) || quantity < 0) return;
    setCart((current) => {
      const next = { ...current };
      if (quantity === 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  };
  const decrement = (id) =>
    setCart((current) => {
      const next = { ...current };
      if ((next[id] || 0) <= 1) delete next[id];
      else next[id]--;
      return next;
    });
  const remove = (id) =>
    setCart((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  const cartItems = Object.entries(cart).flatMap(([id, qty]) => {
    const product = products.find((item) => item.id === id);
    return product
      ? [
          {
            ...product,
            qty,
            lineTotal: Math.round(product.price * qty * 100) / 100,
          },
        ]
      : [];
  });
  const total = cartItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const itemCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const ordersLink = cartItems.length
    ? `/orders?items=${encodeURIComponent(JSON.stringify(cartItems.map(({ id, name, qty, price, image, lineTotal }) => ({ id, name, qty, price, image, lineTotal }))))}`
    : "/orders";
  const min = Number.parseFloat(minPrice);
  const max = Number.parseFloat(maxPrice);
  const invalidRange =
    Number.isFinite(min) && Number.isFinite(max) && min > max;
  const filtered = products
    .filter((product) => {
      const search = normalize(query.trim());
      return (
        (category === "todas" || product.category === category) &&
        (!styleFilter || product.label === styleFilter) &&
        (!search ||
          normalize(product.name + " " + product.description).includes(
            search,
          )) &&
        (Number.isNaN(min) || product.price >= min) &&
        (Number.isNaN(max) || product.price <= max)
      );
    })
    .sort((a, b) => {
      if (sortOrder === "price-asc")
        return a.price - b.price || a.name.localeCompare(b.name, "pt-PT");
      if (sortOrder === "price-desc")
        return b.price - a.price || a.name.localeCompare(b.name, "pt-PT");
      if (sortOrder === "name") return a.name.localeCompare(b.name, "pt-PT");
      return 0;
    });
  const hasFilters = Boolean(
    query || category !== "todas" || minPrice || maxPrice || styleFilter,
  );
  const activeFilterCount = [
    category !== "todas",
    minPrice,
    maxPrice,
    styleFilter,
  ].filter(Boolean).length;
  const closeFilters = () => {
    setFiltersOpen(false);
    filterButton.current?.focus({ preventScroll: true });
  };
  const clearFilters = () => {
    setQuery("");
    setCategory("todas");
    setMinPrice("");
    setMaxPrice("");
    setStyleFilter("");
  };
  const goToCart = () => {
    const element = document.getElementById("cart");
    element?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
    element?.focus({ preventScroll: true });
  };

  return (
    <div className="mf-editorial-page masterbeer-page">
      <header className="mb-hero">
        <div className="mb-hero-top">
          <Link href="/">MASTERFORK / A NOSSA SELEÇÃO</Link>
          <span>CERVEJAS · PACKS · ACESSÓRIOS</span>
        </div>
        <div className="mb-hero-grid">
          <div>
            <p className="mf-eyebrow">À MESA. ENTRE AMIGOS. À SUA ESCOLHA.</p>
            <h1>
              MasterBeer<span>.</span>
            </h1>
            <p className="mb-hero-tagline">
              O próximo brinde
              <br />
              tem a sua assinatura.
            </p>
            <p className="mb-hero-description">
              Rótulos com personalidades diferentes, packs para descobrir e
              acessórios para servir. Explore a seleção da MasterFork.
            </p>
            <a href="#collection" className="mf-button">
              Explorar a coleção
            </a>
          </div>
          <figure className="mb-hero-product">
            <span className="mb-hero-product-label">EM DESTAQUE / LOIRA</span>
            <Image
              src="/images/masterbeer/loira.webp"
              alt="MasterBeer Loira, imagem do catálogo oficial da MasterFork"
              width={768}
              height={768}
              priority
              sizes="(max-width: 760px) 90vw, 40vw"
            />
            <figcaption>
              MASTERBEER <span>BY MASTERFORK</span>
            </figcaption>
          </figure>
        </div>
        <div className="mb-hero-bottom">
          <span>ESCOLHA O SEU RÓTULO. PREPARE O ENCONTRO.</span>
          <button type="button" onClick={goToCart}>
            <BagIcon /> O seu carrinho{" "}
            <span aria-live="polite">({itemCount})</span>
          </button>
        </div>
      </header>

      <section
        id="collection"
        className="mb-collection"
        aria-labelledby="collection-title"
      >
        <div className="mb-collection-heading">
          <div>
            <p className="mf-eyebrow">A COLEÇÃO MASTERBEER</p>
            <h2 id="collection-title">Encontre o seu favorito.</h2>
          </div>
          <p>
            Escolha os produtos e as quantidades.
            <br />O seu pedido segue no próximo passo.
          </p>
        </div>
        <div
          className="mb-filters"
          role="search"
          aria-label="Procurar e filtrar produtos"
        >
          <div className="mb-filter-toolbar">
            <div className="mb-search-field">
              <label htmlFor="product-search">Procurar na coleção</label>
              <div>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="m16 16 5 5" />
                </svg>
                <input
                  id="product-search"
                  type="search"
                  placeholder="Um rótulo, um pack, uma ideia…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
            </div>
            <div className="mb-sort-field">
              <label id="product-sort-label" htmlFor="product-sort">
                Ordenar por
              </label>
              <SelectField
                id="product-sort"
                labelId="product-sort-label"
                value={sortOrder}
                onChange={setSortOrder}
                options={[
                  { value: "featured", label: "Seleção MasterBeer" },
                  { value: "price-asc", label: "Preço: menor primeiro" },
                  { value: "price-desc", label: "Preço: maior primeiro" },
                  { value: "name", label: "Nome: A a Z" },
                ]}
              />
            </div>
            <button
              ref={filterButton}
              type="button"
              className="mb-filter-toggle"
              aria-expanded={filtersOpen}
              aria-controls="mb-filter-panel"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-label={
                activeFilterCount
                  ? `Filtros, ${activeFilterCount} ativos`
                  : "Filtros"
              }
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 17h16" />
                <circle cx="8" cy="7" r="2" fill="currentColor" />
                <circle cx="16" cy="17" r="2" fill="currentColor" />
              </svg>
              Filtros{" "}
              {activeFilterCount > 0 && <span>{activeFilterCount}</span>}
            </button>
          </div>
          <div
            id="mb-filter-panel"
            className="mb-filter-panel"
            hidden={!filtersOpen}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeFilters();
              }
            }}
          >
            <div className="mb-filter-panel-heading">
              <div>
                <p className="mf-eyebrow">À SUA MEDIDA</p>
                <h3>Afine a sua escolha.</h3>
              </div>
              <button
                type="button"
                onClick={closeFilters}
                aria-label="Fechar filtros"
              >
                ×
              </button>
            </div>
            <div className="mb-filter-panel-fields">
              <div className="mb-style-field">
                <label id="beer-style-label" htmlFor="beer-style">
                  Rótulo
                </label>
                <SelectField
                  id="beer-style"
                  labelId="beer-style-label"
                  value={styleFilter}
                  onChange={(value) => {
                    setStyleFilter(value);
                    if (value) setCategory("cerveja");
                  }}
                  options={[
                    { value: "", label: "Todos os rótulos" },
                    ...products
                      .filter((product) => product.category === "cerveja")
                      .map((product) => ({
                        value: product.label,
                        label: product.label,
                      })),
                  ]}
                />
              </div>
              <div className="mb-price-field">
                <label htmlFor="price-min">Preço mínimo (€)</label>
                <input
                  id="price-min"
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="0"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                />
              </div>
              <div className="mb-price-field">
                <label htmlFor="price-max">Preço máximo (€)</label>
                <input
                  id="price-max"
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="Sem limite"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  aria-invalid={invalidRange}
                  aria-describedby={
                    invalidRange ? "price-range-error" : undefined
                  }
                />
              </div>
            </div>
            {invalidRange && (
              <p id="price-range-error" className="mb-range-error" role="alert">
                O preço máximo deve ser igual ou superior ao mínimo.
              </p>
            )}
            <div className="mb-filter-panel-actions">
              <button
                type="button"
                className="mf-text-link"
                onClick={clearFilters}
              >
                Repor filtros <span aria-hidden="true">↺</span>
              </button>
              <button
                type="button"
                className="mf-button"
                onClick={closeFilters}
              >
                Ver {filtered.length}{" "}
                {filtered.length === 1 ? "produto" : "produtos"}{" "}
              </button>
            </div>
          </div>
          <div className="mb-categories" role="group" aria-label="Categoria">
            {categories.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={category === item.value}
                onClick={() => {
                  setCategory(item.value);
                  if (item.value === "pack" || item.value === "acessorio")
                    setStyleFilter("");
                }}
              >
                {item.label}
                <span>
                  {item.value === "todas"
                    ? products.length
                    : products.filter(
                        (product) => product.category === item.value,
                      ).length}
                </span>
              </button>
            ))}
          </div>
          {hasFilters && (
            <div className="mb-active-filters" aria-label="Filtros aplicados">
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Remover pesquisa"
                >
                  Pesquisa: {query} <span aria-hidden="true">×</span>
                </button>
              )}
              {category !== "todas" && (
                <button
                  type="button"
                  onClick={() => {
                    setCategory("todas");
                    setStyleFilter("");
                  }}
                  aria-label="Remover filtro de categoria"
                >
                  {categories.find((item) => item.value === category)?.label}{" "}
                  <span aria-hidden="true">×</span>
                </button>
              )}
              {styleFilter && (
                <button
                  type="button"
                  onClick={() => setStyleFilter("")}
                  aria-label="Remover filtro de rótulo"
                >
                  {styleFilter} <span aria-hidden="true">×</span>
                </button>
              )}
              {minPrice && (
                <button
                  type="button"
                  onClick={() => setMinPrice("")}
                  aria-label="Remover preço mínimo"
                >
                  Desde {price(Number(minPrice))}{" "}
                  <span aria-hidden="true">×</span>
                </button>
              )}
              {maxPrice && (
                <button
                  type="button"
                  onClick={() => setMaxPrice("")}
                  aria-label="Remover preço máximo"
                >
                  Até {price(Number(maxPrice))}{" "}
                  <span aria-hidden="true">×</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mb-store-layout">
          <div className="mb-catalogue">
            <div className="mb-results">
              <p aria-live="polite">
                {filtered.length}{" "}
                {filtered.length === 1 ? "produto" : "produtos"}
              </p>
              {hasFilters && (
                <button type="button" onClick={clearFilters}>
                  Limpar filtros <span aria-hidden="true">×</span>
                </button>
              )}
            </div>
            {filtered.length ? (
              <div className="mb-product-grid">
                {filtered.map((product) => (
                  <article
                    className="mb-product"
                    key={product.id}
                    style={{ "--product-color": product.color }}
                  >
                    <div className="mb-product-image">
                      <span className="mb-product-type">{product.label}</span>
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={768}
                        height={768}
                        sizes="(max-width: 600px) 100vw, (max-width: 1050px) 45vw, 24vw"
                      />
                    </div>
                    <div className="mb-product-copy">
                      <h3>{product.name}</h3>
                      <p>{product.description}</p>
                      <div className="mb-product-bottom">
                        <strong>{price(product.price)}</strong>
                        <Quantity
                          product={product}
                          quantity={cart[product.id] || 0}
                          add={add}
                          decrement={decrement}
                          setQuantity={setQuantity}
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mb-empty-results">
                <h3>Vamos tentar outra escolha?</h3>
                <p>Não encontrámos produtos com estes filtros.</p>
                <button
                  className="mf-button"
                  type="button"
                  onClick={clearFilters}
                >
                  Ver toda a coleção
                </button>
              </div>
            )}
          </div>
          <aside
            id="cart"
            className="mb-cart"
            aria-labelledby="cart-title"
            tabIndex={-1}
          >
            <div className="mb-cart-heading">
              <BagIcon />
              <h2 id="cart-title">O seu carrinho</h2>
              <span aria-live="polite">{itemCount}</span>
            </div>
            {cartItems.length ? (
              <ul className="mb-cart-items">
                {cartItems.map((item) => (
                  <li key={item.id}>
                    <div className="mb-cart-item-top">
                      <Image src={item.image} alt="" width={56} height={64} />
                      <div>
                        <h3>{item.name}</h3>
                        <p>{price(item.price)} / unidade</p>
                      </div>
                      <strong>{price(item.lineTotal)}</strong>
                    </div>
                    <div className="mb-cart-item-controls">
                      <Quantity
                        product={item}
                        quantity={item.qty}
                        add={add}
                        decrement={decrement}
                        setQuantity={setQuantity}
                        cart
                      />
                      <button
                        type="button"
                        className="mb-remove"
                        onClick={() => remove(item.id)}
                        aria-label={`Remover ${item.name} do carrinho`}
                      >
                        Remover
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mb-cart-empty">
                <BagIcon />
                <p>O seu próximo brinde começa por uma escolha.</p>
                <span>Adicione um produto à coleção que quer levar.</span>
              </div>
            )}
            <div className="mb-cart-total">
              <span>Total dos produtos</span>
              <strong>{price(total)}</strong>
            </div>
            {cartItems.length ? (
              <Link href={ordersLink} className="mf-button mb-checkout">
                Finalizar encomenda
              </Link>
            ) : (
              <button className="mf-button mb-checkout" type="button" disabled>
                Finalizar encomenda
              </button>
            )}
            <p className="mb-cart-note">
              No próximo passo pode rever os produtos e enviar o pedido à
              MasterFork.
            </p>
          </aside>
        </div>
      </section>
      <section className="mb-service-note">
        <p className="mf-eyebrow">MASTERBEER / MASTERFORK</p>
        <h2>
          Uma escolha para a mesa.
          <br />
          Uma conversa para o seu negócio.
        </h2>
        <Link href="/contacts" className="mf-text-link">
          Fale connosco
        </Link>
      </section>
      {!mobileCartHidden && (
        <button
          type="button"
          className="mb-mobile-cart"
          onClick={goToCart}
          aria-label={`Ver carrinho, ${itemCount} produtos`}
        >
          <BagIcon />
          <span>Carrinho ({itemCount})</span>
          <strong>{price(total)}</strong>
        </button>
      )}
    </div>
  );
}
