"use client";
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { beers, formatPrice } from '../lib/products';

// Da mais escura para a mais clara e de volta, para o cabeçalho assentar em cores escuras
const order = ['preta', 'ruiva', 'loira', 'ipa', 'cidra'];
const shelf = order.map((key) => beers.find((b) => b.id.endsWith(key)));

export default function BeerShelf({ onAdd, top = false }) {
  const [openId, setOpenId] = useState(shelf[top ? 0 : 2].id);

  return (
    <div
      data-dark
      className={`flex flex-col overflow-hidden lg:flex-row ${top ? 'hero lg:h-[max(38rem,88svh)]' : 'lg:h-[max(38rem,92svh)]'}`}
    >
      {shelf.map((b, i) => {
        const open = b.id === openId;
        const ink = b.short === 'Loira' ? 'text-tinta' : 'text-white';
        return (
          <article
            key={b.id}
            data-open={open}
            onMouseEnter={() => setOpenId(b.id)}
            style={{ backgroundColor: b.color }}
            className={`beer-panel relative overflow-hidden ${ink} ${top && i === 0 ? 'max-lg:box-content max-lg:pt-16' : ''}`}
          >
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`cerveja-${b.id}`}
              onClick={() => setOpenId(b.id)}
              className={`absolute inset-0 z-10 flex w-full items-start px-5 pt-4 text-left focus-visible:-outline-offset-8 sm:px-8 lg:px-7 ${top ? 'lg:pt-28' : 'lg:pt-8'} ${top && i === 0 ? 'max-lg:!pt-20' : ''}`}
            >
              <span className="poster text-[3.4rem] lg:text-[clamp(3.6rem,6vw,6.4rem)]">{b.short}</span>
            </button>
            <Image
              src={b.bottle}
              alt={`Garrafa de ${b.name}`}
              width={256}
              height={904}
              sizes="(max-width: 1023px) 160px, 240px"
              className={`pointer-events-none absolute w-auto max-w-none drop-shadow-[0_24px_28px_rgba(0,0,0,0.35)] transition-transform duration-500 motion-reduce:transition-none
                max-lg:right-[8%] max-lg:h-[23.5rem] ${open ? 'max-lg:-bottom-4' : 'max-lg:top-2'}
                lg:bottom-[-3%] lg:h-[70%] ${open ? 'lg:right-[8%] lg:translate-y-[-4%]' : 'lg:right-1/2 lg:translate-x-1/2'}`}
            />
            <div
              id={`cerveja-${b.id}`}
              className={`absolute bottom-6 left-5 z-20 w-[52%] max-w-60 transition-opacity sm:left-8 lg:bottom-10 lg:left-7 ${open ? 'opacity-100 delay-200 duration-300' : 'invisible opacity-0 duration-100'}`}
            >
              <p className="text-lg leading-snug lg:text-xl lg:leading-snug">{b.description}</p>
              <p className="mt-3 text-3xl font-bold tabular-nums">{formatPrice(b.packs[0].price)}</p>
              <p className="leading-snug">{b.packs[0].label}</p>
              {onAdd ? (
                <button type="button" onClick={() => onAdd(`${b.id}-${b.packs[0].id}`)} className="btn mt-4 bg-white !px-6 text-tinta hover:bg-tinta hover:text-white">
                  Adicionar<span className="sr-only"> {b.name}, {b.packs[0].label}</span>
                </button>
              ) : (
                <Link href="/shop" className="btn mt-5 bg-white !px-6 text-tinta hover:bg-tinta hover:text-white">
                  Comprar<span className="sr-only"> {b.name}</span>
                </Link>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
