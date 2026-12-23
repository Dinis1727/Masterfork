import Link from 'next/link';
import Image from 'next/image';

export default function HeroSection() {
  return (
    <section data-dark className="hero relative flex min-h-[max(38rem,100svh)] items-end overflow-hidden bg-garrafa text-white">
      <Image
        src="/fotos/cozinheiro.jpg"
        alt="Cozinheiro de costas na passagem de uma cozinha profissional, durante o serviço"
        fill
        priority
        quality={85}
        sizes="100vw"
        className="object-cover object-[42%_40%]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-garrafa via-garrafa/25 via-55% to-garrafa/40" />
      <div className="shell relative pb-10 pt-40 md:pb-14">
        <h1 className="poster text-[clamp(4.6rem,15.2vw,14.5rem)]">
          Da ideia à
          <br />
          casa cheia
        </h1>
        <div className="mt-8 flex flex-col gap-7 md:mt-10 md:flex-row md:items-end md:justify-between">
          <p className="max-w-[40ch] text-xl leading-snug md:text-2xl md:leading-snug">
            Consultoria, equipa, equipamento e formação para restaurantes e hotéis. E uma cerveja artesanal para pôr na mesa.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/contacts" className="btn btn-primary">Falar do meu projeto</Link>
            <Link href="/shop" className="btn border border-white/70 hover:bg-white hover:text-tinta">Ver a cerveja</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
