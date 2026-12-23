import Link from 'next/link';
import Image from 'next/image';
import HeroSection from '../components/HeroSection';
import ServicesShowcase from '../components/ServicesShowcase';
import BeerShelf from '../components/BeerShelf';

const reviews = [
  { name: 'Hugo Marques', text: 'Bom ambiente. Pessoal muito divertido. Gostei muito do workshop.' },
  { name: 'Catarina Rodrigues', text: 'Cerveja artesanal excelente, especialmente a Loira, a minha favorita.' },
  { name: 'Ariana Oliveira', text: 'Formação 5 estrelas. Recomendo!' },
];

const workshops = [
  { title: 'Bombons', time: 'Masterclass de 12 horas', image: '/fotos/bombons.jpg', alt: 'Bombons de chocolate pintados à mão', position: '' },
  { title: 'Ovos da Páscoa', time: 'Workshop de 4 horas', image: '/fotos/ovos.jpg', alt: 'Ovos da Páscoa em chocolate com laços', position: 'object-[25%_50%]' },
];

export default function Home() {
  return (
    <>
      <HeroSection />
      <ServicesShowcase />

      <section aria-labelledby="masterbeer">
        <div className="shell grid gap-6 pb-12 pt-20 md:pt-28 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <h2 id="masterbeer" className="poster text-[clamp(4rem,11vw,10rem)]">Masterbeer</h2>
          <p className="max-w-[44ch] text-xl leading-snug text-tinta-suave lg:pb-3">
            A nossa cerveja artesanal. Cinco variedades, cada uma com a sua personagem no rótulo e o seu lugar à mesa.
          </p>
        </div>
        <BeerShelf />
      </section>

      <section data-dark className="bg-garrafa text-white">
        <div className="shell grid gap-12 py-20 md:py-28 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <div className="lg:py-6">
            <h2 className="poster text-[clamp(3.8rem,8vw,7.5rem)]">Aprender com as mãos na massa</h2>
            <p className="mt-7 max-w-[42ch] text-xl leading-snug text-white/85">
              Na Academia Masterfork há workshops abertos a toda a gente e formação à medida para equipas de cozinha, pastelaria, sala e bar.
            </p>
            <Link href="/training" className="btn btn-primary mt-9">Ver a formação</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            {workshops.map((w, i) => (
              <figure key={w.title} className={i ? 'mt-16 md:mt-28' : ''}>
                <div className="relative aspect-[3/4]">
                  <Image src={w.image} alt={w.alt} fill sizes="(max-width: 1024px) 50vw, 400px" className={`object-cover ${w.position}`} />
                </div>
                <figcaption className="mt-4 leading-snug">
                  <strong className="block text-2xl font-bold">{w.title}</strong>
                  <span className="text-white/80">{w.time}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="grid lg:grid-cols-2">
        <div className="relative min-h-96 lg:min-h-[46rem]">
          <Image src="/fotos/hero.jpg" alt="Mão de um cozinheiro a finalizar um prato servido em copo" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover object-[60%_50%]" />
        </div>
        <div className="flex flex-col justify-center gap-12 px-5 py-16 sm:px-8 lg:px-20">
          <h2 className="text-2xl tracking-normal">Quem já cá esteve</h2>
          {reviews.map((r) => (
            <figure key={r.name}>
              <blockquote className="max-w-[24ch] text-3xl font-bold leading-[1.08] tracking-[-0.02em] md:text-[2.6rem]" style={{ fontStretch: '80%' }}>
                “{r.text}”
              </blockquote>
              <figcaption className="mt-3 text-lg text-tinta-suave">{r.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-laranja text-tinta">
        <div className="shell py-20 md:py-28">
          <h2 className="max-w-[24ch] text-4xl md:text-6xl">Vai abrir uma casa, ou quer pôr a sua a funcionar melhor?</h2>
          <a href="tel:+351963962074" className="poster mt-8 block whitespace-nowrap text-[clamp(4.2rem,17vw,16rem)] tabular-nums hover:underline hover:decoration-[0.05em] hover:underline-offset-[0.06em]">
            963 962 074
          </a>
          <p className="mt-6 text-xl">
            Ou escreva para{' '}
            <a href="mailto:geral@masterfork.pt" className="font-semibold underline decoration-2 underline-offset-4">geral@masterfork.pt</a>.
          </p>
        </div>
      </section>
    </>
  );
}
