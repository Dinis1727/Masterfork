import Image from "next/image";
import Link from "next/link";

const services = [
  {
    id: "consultoria",
    title: "Pensar a operação.",
    label: "Consultoria estratégica",
    intro:
      "Mapeamos processos e definimos os próximos passos para restaurantes, hotéis e cozinhas profissionais.",
    details:
      "Do diagnóstico à organização do serviço, com atenção aos processos, às equipas e às ferramentas de trabalho.",
    cta: "Conversar sobre consultoria",
    href: "/contacts",
  },
  {
    id: "formacao",
    title: "Desenvolver pessoas.",
    label: "Academia & formação",
    intro:
      "Formação para equipas de cozinha, pastelaria, bar e serviço de sala.",
    details:
      "Explore as áreas da academia e encontre uma proposta de aprendizagem alinhada com a sua equipa.",
    cta: "Conhecer a academia",
    href: "/training",
  },
  {
    id: "renting",
    title: "Equipar o projeto.",
    label: "Renting de equipamentos",
    intro: "Equipamentos para dar resposta às necessidades da sua operação.",
    details:
      "Cozinhas, cafetarias, frio e pastelaria. Fale connosco sobre o equipamento e o modelo adequado ao seu projeto.",
    cta: "Falar sobre equipamentos",
    href: "/contacts?type=renting",
  },
  {
    id: "recrutamento",
    title: "Encontrar o talento.",
    label: "Recrutamento",
    intro:
      "Ligamos profissionais de hotelaria e restauração às equipas certas.",
    details:
      "Partilhe as necessidades da sua operação para conversarmos sobre os perfis e as competências que procura.",
    cta: "Falar sobre recrutamento",
    href: "/contacts",
  },
];

export const metadata = {
  title: "Soluções | MasterFork",
  description:
    "Consultoria, formação, renting de equipamentos e recrutamento para o seu projeto de hotelaria e restauração.",
};

export default function ServicesPage() {
  return (
    <div className="mf-editorial-page">
      <header className="mf-interior-heading">
        <p className="mf-eyebrow">SOLUÇÕES MASTERFORK</p>
        <h1>
          Uma visão de conjunto.
          <br />
          <em>Um apoio à sua medida.</em>
        </h1>
        <p>
          Da ideia ao serviço, as pessoas e a operação fazem parte da mesma
          experiência. Descubra onde podemos ajudar.
        </p>
      </header>
      <div className="mf-services-detail">
        {services.map((service, index) => (
          <article
            id={service.id}
            key={service.id}
            className="mf-service-detail"
          >
            <div className="mf-service-detail-image">
              <Image
                src={`/services/${service.id}.png`}
                alt={service.label}
                fill
                sizes="(max-width: 760px) 100vw, 45vw"
              />
            </div>
            <div className="mf-service-detail-copy">
              <p className="mf-eyebrow">
                0{index + 1} / {service.label.toUpperCase()}
              </p>
              <h2>{service.title}</h2>
              <p>{service.intro}</p>
              <p>{service.details}</p>
              <Link href={service.href} className="mf-button">
                {service.cta}
              </Link>
            </div>
          </article>
        ))}
      </div>
      <div className="mf-interior-end">
        <p>Ainda não sabe por onde começar?</p>
        <Link href="/contacts" className="mf-text-link">
          Vamos conversar
        </Link>
      </div>
    </div>
  );
}
