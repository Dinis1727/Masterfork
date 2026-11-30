import Link from "next/link";
import SocialIcon from "../../components/SocialIcon";

export const metadata = {
  title: "Contactos | MasterFork",
  description:
    "Entre em contacto com a MasterFork. Encontre-nos em Ovar para conversar sobre o seu projeto de hotelaria e restauração.",
};

export default function ContactsPage() {
  return (
    <div className="mf-editorial-page">
      <header className="mf-interior-heading">
        <p className="mf-eyebrow">CONTACTOS / MASTERFORK</p>
        <h1>
          Boas ideias começam
          <br />
          <em>à conversa.</em>
        </h1>
        <p>
          Conte-nos o que tem em mente. Estamos em Ovar, com a porta aberta a
          novos projetos de hotelaria e restauração.
        </p>
      </header>
      <section className="mf-contact-grid" aria-label="Contactos e horário">
        <div className="mf-contact-primary">
          <p className="mf-eyebrow">FALE CONNOSCO</p>
          <a href="mailto:geral@masterfork.pt">
            geral@masterfork.pt
          </a>
          <a href="tel:+351963962074">
            +351 963 962 074
          </a>
          <a
            href="https://www.instagram.com/_masterfork_"
            target="_blank"
            rel="noopener noreferrer"
            className="mf-text-link mf-social-link"
          >
            <SocialIcon network="instagram" /> Instagram
          </a>
          <a
            href="https://www.facebook.com/Masterfork.solucoes.hoteleiras/"
            target="_blank"
            rel="noopener noreferrer"
            className="mf-text-link mf-social-link"
          >
            <SocialIcon network="facebook" /> Facebook
          </a>
        </div>
        <div className="mf-contact-hours">
          <p className="mf-eyebrow">HORÁRIO</p>
          <dl>
            <div>
              <dt>Segunda a sexta</dt>
              <dd>08h00 — 20h00</dd>
            </div>
            <div>
              <dt>Sábado</dt>
              <dd>08h30 — 17h00</dd>
            </div>
            <div>
              <dt>Domingo</dt>
              <dd>Encerrado</dd>
            </div>
          </dl>
        </div>
      </section>
      <section className="mf-location" aria-labelledby="location-title">
        <div>
          <p className="mf-eyebrow">OVAR, PORTUGAL</p>
          <h2 id="location-title">
            Encontramo-nos
            <br />
            <em>por aqui.</em>
          </h2>
          <address>
            Rua Família de Colares Pinto 1695
            <br />
            3880-163 Ovar
          </address>
          <p>
            Contacte-nos antes da visita para prepararmos a conversa sobre o seu
            projeto.
          </p>
          <a
            href="https://www.google.com/maps/dir/?api=1&destination=Masterfork+Rua+Familia+de+Colares+Pinto+1695+Ovar"
            target="_blank"
            rel="noopener noreferrer"
            className="mf-button"
          >
            Como chegar
          </a>
        </div>
        <iframe
          title="Localização da MasterFork em Ovar"
          src="https://www.google.com/maps/embed?pb=!1m10!1m8!1m3!1d328.1934795397188!2d-8.658861775249601!3d40.85829732834936!3m2!1i1024!2i768!4f13.1!5e1!3m2!1spt-BR!2sus!4v1762177189959!5m2!1spt-BR!2sus"
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>
      <div className="mf-interior-end">
        <p>Já conhece a MasterFork? Partilhe a sua experiência.</p>
        <Link
          href="https://www.google.com/search?q=MASTERFORK+Ovar+Cr%C3%ADticas"
          target="_blank"
          rel="noopener noreferrer"
          className="mf-text-link"
        >
          Deixar avaliação
        </Link>
      </div>
    </div>
  );
}
