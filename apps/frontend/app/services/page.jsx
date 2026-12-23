import Link from 'next/link';
import Image from 'next/image';
import PageHero from '../../components/PageHero';
import { services } from '../../lib/services';

export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Serviços"
        lead="Pode contratar só um serviço ou juntar vários. Quem abre uma casa costuma começar pela consultoria e pelo equipamento."
        image="/fotos/hero.jpg"
        alt="Mão de um cozinheiro a finalizar um prato servido em copo"
        position="object-[50%_35%]"
      />
      <div className="lg:[&>*:nth-child(even)>div:first-child]:order-2">
        {services.map((s, i) => (
          <article key={s.id} id={s.id} className="grid lg:min-h-[44rem] lg:grid-cols-2">
            <div className="relative h-80 bg-cinza sm:h-[30rem] lg:h-auto">
              <Image src={s.image} alt={s.alt} fill priority={i === 0} sizes="(max-width: 768px) 100vw, 50vw" className={`object-cover ${s.position || ''}`} />
            </div>
            <div className="flex flex-col items-start justify-center px-5 py-14 sm:px-8 lg:px-20">
              <h2 className="poster text-[clamp(3.8rem,7vw,7rem)]">{s.title}</h2>
              <p className="mt-6 max-w-[38ch] text-2xl font-semibold leading-snug">{s.intro}</p>
              <p className="mt-4 max-w-[56ch] text-lg text-tinta-suave">{s.details}</p>
              <Link href={s.href} className="btn btn-primary mt-8">{s.cta}</Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
