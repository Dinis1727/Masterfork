import Link from 'next/link';
import Image from 'next/image';
import { services } from '../lib/services';
import { hours } from '../lib/contact';

const pages = [
  { href: '/training', label: 'Academia' },
  { href: '/shop', label: 'Cerveja Masterbeer' },
  { href: '/contacts', label: 'Contactos' },
  { href: '/login', label: 'Área de cliente' },
];

const heading = 'mb-4 text-lg tracking-normal';
const link = 'py-1 text-tinta-suave decoration-laranja decoration-2 underline-offset-4 hover:text-tinta hover:underline';

export default function Footer() {
  return (
    <footer className="border-t border-cinza-linha bg-white text-tinta">
      <div className="shell grid grid-cols-2 gap-x-8 gap-y-10 pb-12 pt-14 md:grid-cols-4 md:gap-y-12 md:pt-16 lg:grid-cols-[1.7fr_1fr_1.1fr_1.4fr_1.5fr] lg:pt-20">
        <div className="col-span-2 md:col-span-4 lg:col-span-1">
          <Image src="/masterfork-logotipo-escuro.png" width={1204} height={284} sizes="240px" alt="Masterfork" className="h-14 w-auto" />
          <p className="mt-5 max-w-[30ch] leading-snug text-tinta-suave">
            Serviços para restaurantes e hotéis, e cerveja artesanal.
          </p>
        </div>

        <nav aria-labelledby="rodape-servicos">
          <h2 id="rodape-servicos" className={heading}>Serviços</h2>
          <ul>
            {services.map((s) => (
              <li key={s.id} className="flex"><Link href={`/services#${s.id}`} className={link}>{s.title}</Link></li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="rodape-site">
          <h2 id="rodape-site" className={heading}>Masterfork</h2>
          <ul>
            {pages.map((p) => (
              <li key={p.href} className="flex"><Link href={p.href} className={link}>{p.label}</Link></li>
            ))}
          </ul>
        </nav>

        <div className="max-md:col-span-2">
          <h2 className={heading}>Horário</h2>
          <dl className="space-y-3 leading-snug">
            {hours.map(([day, time]) => (
              <div key={day}>
                <dt className="text-tinta-suave">{day}</dt>
                <dd className="font-medium tabular-nums">{time}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="max-md:col-span-2">
          <h2 className={heading}>Fale connosco</h2>
          <a href="tel:+351963962074" className="block text-3xl font-bold tabular-nums hover:underline" style={{ fontStretch: '80%' }}>963 962 074</a>
          <a href="mailto:geral@masterfork.pt" className="text-link mt-2 inline-block">geral@masterfork.pt</a>
          <address className="mt-5 not-italic leading-snug text-tinta-suave">
            Rua Família de Colares Pinto 1695
            <br />
            3880-163 Ovar
          </address>
        </div>
      </div>

      <div className="shell">
        <div className="flex flex-col gap-3 border-t border-cinza-linha py-6 text-tinta-suave md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Masterfork. Beba com moderação.</p>
          <div className="flex flex-wrap gap-x-7 gap-y-1">
            <a href="https://www.instagram.com/_masterfork_" target="_blank" rel="noreferrer" className={link}>Instagram</a>
            <a href="https://www.livroreclamacoes.pt/" target="_blank" rel="noreferrer" className={link}>Livro de Reclamações</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
