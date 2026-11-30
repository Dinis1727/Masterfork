import Image from "next/image";
import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="mf-hospitality-hero" aria-labelledby="hero-title">
      <div className="mf-hospitality-heading">
        <div>
          <p className="mf-eyebrow">MASTERFORK · HOTELARIA & RESTAURAÇÃO</p>
          <h1 id="hero-title">Saber fazer.<br />Saber receber.</h1>
        </div>
        <div className="mf-hospitality-intro">
          <p>Da cozinha à sala, das pessoas à operação. Apoiamos o seu projeto com consultoria, formação e soluções para a hotelaria e restauração.</p>
          <Link href="/contacts" className="mf-button">Fale connosco</Link>
        </div>
      </div>
      <figure className="mf-hospitality-photo">
        <Image src="/images/masterfork-kitchen.webp" alt="Uma cozinha profissional em serviço, imagem publicada no site oficial MasterFork" fill priority sizes="(min-width: 1600px) 1440px, 90vw" />
        <figcaption><span>Pessoas. Saber. Experiência.</span><span>MASTERFORK / OVAR</span></figcaption>
      </figure>
      <nav className="mf-hospitality-paths" aria-label="Explore a MasterFork">
        <Link href="#solucoes"><strong>Para o seu negócio</strong><span>Consultoria, equipamentos e pessoas</span></Link>
        <Link href="/training"><strong>Para a sua equipa</strong><span>Academia & formação profissional</span></Link>
        <Link href="/shop"><strong>Para a sua mesa</strong><span>Conheça a seleção MasterBeer</span></Link>
      </nav>
    </section>
  );
}