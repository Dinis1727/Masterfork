import Link from "next/link";
import Image from "next/image";
import HeroSection from "../components/HeroSection";
import { products } from "../lib/catalog";

const solutions = [
  { id: "consultoria", label: "Consultoria", title: "Uma visão para a sua operação.", copy: "Do diagnóstico aos processos. Uma visão integrada para o seu restaurante ou hotel.", cta: "Conhecer a consultoria", href: "/services#consultoria" },
  { id: "formacao", label: "Academia & formação", title: "Conhecimento que se leva para o serviço.", copy: "Cozinha, pastelaria, bar e sala. Explore as áreas de aprendizagem para si ou para a sua equipa.", cta: "Explorar a Academia", href: "/training" },
  { id: "renting", label: "Equipamentos", title: "Equipar cada parte do projeto.", copy: "Soluções de equipamento adaptadas às necessidades da sua operação. Fale connosco sobre o modelo adequado ao seu projeto.", cta: "Ver soluções de equipamento", href: "/services#renting" },
  { id: "recrutamento", label: "Recrutamento", title: "As pessoas fazem a diferença.", copy: "Ligar profissionais de hotelaria e restauração às equipas certas. Partilhe connosco as necessidades da sua operação.", cta: "Conhecer o recrutamento", href: "/services#recrutamento" },
];
const selection = ["masterbeer-loira", "masterbeer-ipa", "masterbeer-ruiva", "masterbeer-preta"].map(id => products.find(product => product.id === id));
const currency = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" });

export default function Home() {
  return (
    <div className="mf-home">
      <HeroSection />
      <section id="solucoes" className="mf-expertise" aria-labelledby="solutions-title">
        <div className="mf-expertise-intro">
          <p className="mf-eyebrow">SOLUÇÕES À SUA MEDIDA</p>
          <h2 id="solutions-title">O seu projeto.<br />A nossa atenção ao detalhe.</h2>
          <p>Cada negócio tem o seu ponto de partida. Encontre o apoio de que precisa, das pessoas aos processos e aos equipamentos.</p>
          <Link href="/services" className="mf-text-link">Todas as soluções</Link>
        </div>
        <div className="mf-expertise-list">
          {solutions.map((solution, index) => (
            <details name="masterfork-solutions" className="mf-expertise-item" key={solution.id} open={index === 0}>
              <summary><h3>{solution.label}</h3><span className="mf-disclosure-icon" aria-hidden="true" /></summary>
              <div className="mf-expertise-content"><p className="mf-expertise-subtitle">{solution.title}</p><p>{solution.copy}</p><Link href={solution.href} className="mf-text-link">{solution.cta}</Link></div>
            </details>
          ))}
        </div>
      </section>
      <section className="mf-learning" aria-labelledby="academy-title">
        <div className="mf-learning-image"><Image src="/images/masterfork-workshop.webp" alt="Participantes no workshop Comer sem Culpa da Academia MasterFork" fill sizes="(max-width: 760px) 100vw, 48vw" /></div>
        <div className="mf-learning-copy">
          <p className="mf-eyebrow">ACADEMIA MASTERFORK</p>
          <h2 id="academy-title">A experiência<br />também se aprende.</h2>
          <p>Conhecimento, prática e partilha. Formação para quem trabalha em cozinha, pastelaria, bar e serviço de sala.</p>
          <ul><li>Cozinha profissional</li><li>Pastelaria & padaria</li><li>Serviço de mesa & bar</li></ul>
          <Link href="/training" className="mf-button">Conhecer a Academia</Link>
        </div>
      </section>
      <section className="mf-tasting" aria-labelledby="beer-title">
        <div className="mf-tasting-heading">
          <div><p className="mf-eyebrow">MASTERBEER · BY MASTERFORK</p><h2 id="beer-title">Uma seleção.<br />Várias personalidades.</h2></div>
          <div><p>Dos perfis suaves aos maltes torrados. Descubra os rótulos, os packs e os acessórios da nossa loja.</p><Link href="/shop" className="mf-button mf-button-outline">Explorar a MasterBeer</Link></div>
        </div>
        <div className="mf-tasting-grid">
          {selection.map(product => <Link href="/shop#collection" className="mf-tasting-product" key={product.id}>
            <div className="mf-tasting-image" style={{ "--product-color": product.color }}><Image src={product.image} alt={product.name} fill sizes="(max-width: 760px) 45vw, 23vw" /></div>
            <div className="mf-tasting-product-heading"><h3>{product.label}</h3><span>{currency.format(product.price)}</span></div>
            <p>{product.description}</p>
          </Link>)}
        </div>
      </section>
      <section className="mf-project-invitation" aria-labelledby="project-title">
        <div><p className="mf-eyebrow">VAMOS CONVERSAR</p><h2 id="project-title">O próximo passo começa consigo.</h2><p>Conte-nos o que tem em mente para o seu projeto de hotelaria ou restauração.</p></div>
        <Link href="/contacts" className="mf-button">Entrar em contacto</Link>
      </section>
    </div>
  );
}