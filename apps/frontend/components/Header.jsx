"use client";
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from './AuthProvider';

const links = [
  { href: '/services', label: 'Serviços' },
  { href: '/training', label: 'Formação' },
  { href: '/shop', label: 'Cerveja' },
  { href: '/contacts', label: 'Contactos' },
];

// Páginas que abrem com fotografia ou cor escura por baixo do cabeçalho
const darkTop = ['/', '/services', '/training', '/shop', '/contacts'];

export default function Header() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const ref = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState({ dark: darkTop.includes(pathname), scrolled: false, hidden: false });

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const line = ref.current.offsetHeight / 2;
      const dark = [...document.querySelectorAll('[data-dark]')].some((el) => {
        const box = el.getBoundingClientRect();
        return box.top <= line && box.bottom >= line;
      });
      const moved = Math.abs(y - last) > 6;
      const down = y > last;
      setView((v) => {
        const next = { dark, scrolled: y > 24, hidden: y < 140 ? false : moved ? down : v.hidden };
        return next.dark === v.dark && next.scrolled === v.scrolled && next.hidden === v.hidden ? v : next;
      });
      if (moved) last = y;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [pathname]);

  const account = !loading && user ? { href: '/profile', label: 'A minha conta' } : { href: '/login', label: 'Entrar' };
  const light = menuOpen || view.dark;

  return (
    <header
      ref={ref}
      data-tone={light ? 'dark' : 'light'}
      data-scrolled={view.scrolled}
      data-hidden={view.hidden && !menuOpen}
      data-open={menuOpen}
      className={`site-header fixed inset-x-0 top-0 z-50 ${light ? 'text-white' : 'text-tinta'} ${menuOpen ? 'max-md:min-h-dvh max-md:bg-garrafa' : ''}`}
    >
      <div className="shell flex flex-wrap items-center justify-between py-4 md:py-5">
        <Link href="/" aria-label="Masterfork, página inicial">
          <Image
            src={light ? '/masterfork-logotipo-branco.png' : '/masterfork-logotipo-escuro.png'}
            width={1204}
            height={284}
            sizes="220px"
            alt=""
            className="h-10 w-auto md:h-12"
            priority
          />
        </Link>
        <button
          type="button"
          className="-mr-2.5 grid h-12 w-12 place-items-center md:hidden"
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg viewBox="0 0 28 28" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d={menuOpen ? 'M6 6l16 16M22 6L6 22' : 'M3 7h22M3 14h22M3 21h22'} />
          </svg>
        </button>
        <nav
          id="site-nav"
          aria-label="Principal"
          className={`${menuOpen ? 'flex' : 'hidden'} w-full flex-col pt-10 text-5xl font-bold md:flex md:w-auto md:flex-row md:items-center md:gap-8 md:p-0 md:text-[1.0625rem] md:font-semibold`}
        >
          {[...links, account].map(({ href, label }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                className={`py-2 decoration-laranja decoration-[3px] underline-offset-8 hover:underline ${isActive ? 'underline' : ''}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
