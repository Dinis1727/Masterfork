import Link from "next/link";
import SocialIcon from "./SocialIcon";

export default function Footer() {
  return (
    <footer className="mf-footer">
      <div className="mf-footer-grid">
        <div>
          <Link href="/" className="mf-footer-brand">
            MasterFork
          </Link>
          <p>
            Pessoas, saber e soluções.
            <br />À medida da sua hospitalidade.
          </p>
        </div>
        <nav aria-label="Explorar">
          <span className="mf-eyebrow">EXPLORAR</span>
          <Link href="/services">Soluções</Link>
          <Link href="/training">Academia</Link>
          <Link href="/shop">MasterBeer</Link>
          <Link href="/orders">Pedidos & encomendas</Link>
        </nav>
        <div>
          <span className="mf-eyebrow">VAMOS CONVERSAR</span>
          <a href="mailto:geral@masterfork.pt">geral@masterfork.pt</a>
          <a href="tel:+351963962074">+351 963 962 074</a>
          <Link href="/contacts">Visite-nos em Ovar</Link>
          <a
            href="https://www.instagram.com/_masterfork_"
            className="mf-social-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            <SocialIcon network="instagram" />
            Instagram
          </a>
          <a
            href="https://www.facebook.com/Masterfork.solucoes.hoteleiras/"
            className="mf-social-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            <SocialIcon network="facebook" />
            Facebook
          </a>
        </div>
      </div>
      <div className="mf-footer-bottom">
        <span>© {new Date().getFullYear()} MasterFork</span>
        <span>HOTELARIA & RESTAURAÇÃO · OVAR, PORTUGAL</span>
        <a href="#main-content">Voltar ao topo</a>
      </div>
    </footer>
  );
}
