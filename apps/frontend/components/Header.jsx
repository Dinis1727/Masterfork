"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";

const links = [
  { href: "/", label: "Início" },
  { href: "/services", label: "Soluções" },
  { href: "/training", label: "Academia" },
  { href: "/shop", label: "MasterBeer" },
  { href: "/contacts", label: "Contactos" },
];

export default function Header() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <header className="mf-header">
      <a href="#main-content" className="mf-skip">
        Saltar para o conteúdo
      </a>
      <div className="mf-header-inner">
        <Link href="/" className="mf-brand" aria-label="MasterFork — início">
          <Image
            src="/masterfork-mark.svg"
            width={64}
            height={64}
            alt=""
            priority
          />
          <span>
            MasterFork<small>HOTELARIA & RESTAURAÇÃO</small>
          </span>
        </Link>
        <nav className="mf-desktop-nav" aria-label="Navegação principal">
          {links.map((link) => (
            <Link
              href={link.href}
              key={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          href={!loading && user ? "/profile" : "/login"}
          className="mf-account"
        >
          {!loading && user ? "O meu perfil" : "Área de cliente"}{" "}
        </Link>
        <button
          ref={toggle}
          type="button"
          className="mf-menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </div>
      <nav
        id="mobile-navigation"
        className="mf-mobile-nav"
        hidden={!open}
        aria-label="Navegação móvel"
      >
        {links.map((link, index) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            aria-current={pathname === link.href ? "page" : undefined}
          >
            <small>0{index + 1}</small>
            {link.label}
          </Link>
        ))}
        <Link
          href={user ? "/profile" : "/login"}
          onClick={() => setOpen(false)}
        >
          {user ? "O meu perfil" : "Área de cliente"}
        </Link>
      </nav>
    </header>
  );
}
