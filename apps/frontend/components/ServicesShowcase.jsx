"use client";
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { services } from '../lib/services';

export default function ServicesShowcase() {
  const [active, setActive] = useState(0);

  return (
    <>
      {/* Computador e tablet deitado: o nome escolhido troca a fotografia */}
      <div className="hidden lg:grid lg:grid-cols-[1fr_1.05fr]">
        <div className="flex flex-col justify-center py-24 pl-8 pr-16 xl:pl-[max(2rem,calc((100vw-1440px)/2+2rem))]">
          <h2 className="mb-8 text-2xl tracking-normal">O que fazemos por uma casa</h2>
          {services.map((s, i) => (
            <div key={s.id}>
              <h3>
                <button
                  type="button"
                  aria-expanded={active === i}
                  aria-controls={`servico-${s.id}`}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  className={`poster block py-1.5 text-left text-[clamp(4rem,7.2vw,7.2rem)] transition-colors ${active === i ? 'text-tinta' : 'text-[#82968d] hover:text-tinta'}`}
                >
                  {s.title}
                </button>
              </h3>
              <div id={`servico-${s.id}`} hidden={active !== i} className="pb-6 pt-3">
                <p className="max-w-[42ch] text-xl leading-snug">{s.intro}</p>
                <Link href={`/services#${s.id}`} className="text-link mt-4 inline-block text-lg">
                  Saber mais<span className="sr-only"> sobre {s.title.toLowerCase()}</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
        <div className="relative min-h-[52rem] bg-cinza">
          {services.map((s, i) => (
            <Image
              key={s.id}
              src={s.image}
              alt={active === i ? s.alt : ''}
              fill
              sizes="52vw"
              className={`object-cover transition-opacity duration-500 motion-reduce:transition-none ${s.position || ''} ${active === i ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}
        </div>
      </div>

      {/* Telemóvel e tablet ao alto: cada serviço com a sua fotografia */}
      <div className="lg:hidden">
        <h2 className="section-title shell pb-8 pt-16">O que fazemos por uma casa</h2>
        <div className="grid gap-1 sm:grid-cols-2">
          {services.map((s) => (
            <Link key={s.id} href={`/services#${s.id}`} className="relative flex h-96 items-end overflow-hidden bg-garrafa text-white">
              <Image src={s.image} alt="" fill sizes="(max-width: 640px) 100vw, 50vw" className={`object-cover ${s.position || ''}`} />
              <span className="absolute inset-0 bg-gradient-to-t from-garrafa via-garrafa/30 via-50% to-transparent" />
              <span className="relative p-5 sm:p-7">
                <strong className="poster block text-6xl">{s.title}</strong>
                <span className="mt-3 block max-w-[36ch] text-lg leading-snug">{s.intro}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
