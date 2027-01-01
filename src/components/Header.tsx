'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon from './Icon';
import Logo from './Logo';
import { useUI } from './UI';
import * as I from '@/lib/icons';
import { NAV } from '@/lib/site';
import { hasJoined, hasSession } from '@/lib/waitlist';

declare global {
  interface Window {
    DEL?: { run?: () => void; salir?: () => void; ses?: boolean; [k: string]: unknown };
  }
}

export default function Header() {
  const pathname = usePathname() || '/';
  const { openSearch, openWaitlist } = useUI();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [joined, setJoined] = useState(false);
  const [ses, setSes] = useState<boolean | null>(null);
  const [mac, setMac] = useState(false);
  const inCourse = pathname.startsWith('/cursos');
  // Con sesión, "Curso" entra directo al curso; sin ella, a la página que lo presenta.
  const [dentro, setDentro] = useState(false);
  const to = (href: string) => (href === '/cursos/' && dentro ? '/cursos/basico/' : href);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    setJoined(hasJoined());
    setDentro(hasSession());
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const j = () => setJoined(true);
    const s = (e: Event) => {
      const v = !!(e as CustomEvent).detail?.in;
      setSes(v);
      setDentro(v);
    };
    window.addEventListener('del:joined', j);
    window.addEventListener('del:session', s);
    if (window.DEL && typeof window.DEL.ses === 'boolean') setSes(window.DEL.ses);
    return () => {
      window.removeEventListener('del:joined', j);
      window.removeEventListener('del:session', s);
    };
  }, []);

  useEffect(() => setMenu(false), [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        openSearch();
      } else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'Escape') setMenu(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openSearch]);

  const isOn = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const account =
    inCourse && ses !== null ? (
      ses ? (
        <button type="button" onClick={() => window.DEL?.salir?.()} className="btn btn-ghost btn-sm">
          <Icon icon={I.logout} size={17} />
          Salir
        </button>
      ) : (
        <a href={`/cursos/cuenta/?m=entrar&next=${encodeURIComponent(pathname)}`} className="btn btn-ghost btn-sm">
          <Icon icon={I.login} size={17} />
          Entrar
        </a>
      )
    ) : null;

  // En la barra, el botón se acorta donde falta sitio (teléfonos grandes y laptops pequeñas) y no sale en los teléfonos pequeños.
  const cta = (bar: boolean) => {
    const label = (long: string, short: string) =>
      bar ? (
        <>
          <span className="min-[560px]:max-lg:hidden xl:hidden">{short}</span>
          <span className="max-[559px]:hidden lg:max-xl:hidden">{long}</span>
        </>
      ) : (
        long
      );
    return joined ? (
      <Link href="/cursos/basico/intro/" className="btn btn-lime btn-sm">
        {label('Ver el preview', 'Preview')}
      </Link>
    ) : (
      <button type="button" onClick={() => openWaitlist('header')} className="btn btn-lime btn-sm">
        {label('Avísame del curso', 'Avísame')}
      </button>
    );
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
      <div
        className={`pointer-events-auto mx-auto max-w-[1180px] border transition-[background-color,border-color,box-shadow] duration-300 ${
          menu ? 'rounded-[28px]' : 'rounded-[999px]'
        } ${
          scrolled || menu
            ? 'border-line-2 bg-[rgb(8_14_18/0.93)] shadow-[0_18px_50px_-18px_rgb(0_0_0/0.8)] backdrop-blur-xl'
            : 'border-line bg-[rgb(8_14_18/0.5)] backdrop-blur-md'
        }`}
      >
        <div className="flex h-[60px] items-center gap-2 pl-3 pr-[9px] sm:pl-4">
          <Link href="/" aria-label="Desde El Lab, inicio" className="flex flex-none items-center rounded-full">
            <Logo width={60} />
          </Link>

          <nav aria-label="Principal" className="ml-3 hidden items-center gap-0.5 lg:flex xl:ml-5">
            {NAV.map(n => (
              <Link
                key={n.href}
                href={to(n.href)}
                aria-current={isOn(n.href) ? 'page' : undefined}
                className="flex h-10 items-center gap-1.5 rounded-full px-3 text-[15px] font-medium xl:px-3.5 leading-none text-soft transition-colors hover:bg-white/[0.07] hover:text-ink aria-[current=page]:bg-white/[0.09] aria-[current=page]:text-ink"
              >
                {n.label}
                {n.href === '/cursos/' && (
                  <>
                    {' '}
                    <span className="translate-y-px font-mono text-[10px] uppercase leading-none tracking-[0.1em] text-lime">Pronto</span>
                  </>
                )}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              className="flex h-10 items-center gap-2.5 rounded-full bg-white/[0.06] pl-3.5 pr-3 text-[14.5px] text-mute transition hover:bg-white/[0.11] hover:text-ink max-md:size-10 max-md:justify-center max-md:p-0 lg:max-xl:size-10 lg:max-xl:justify-center lg:max-xl:p-0"
              aria-label="Buscar"
            >
              <Icon icon={I.search} size={18} />
              <span className="max-md:hidden lg:max-xl:hidden">Buscar</span>
              <span className={`ml-3 flex gap-1 max-xl:hidden ${inCourse ? 'hidden' : ''}`} aria-hidden="true">
                <kbd className="kbd">{mac ? '⌘' : 'Ctrl'}</kbd>
                <kbd className="kbd">K</kbd>
              </span>
            </button>
            <span className="hidden sm:contents">{account}</span>
            <span className="hidden min-[424px]:contents">{cta(true)}</span>
            <button
              type="button"
              onClick={() => setMenu(m => !m)}
              aria-expanded={menu}
              aria-controls="del-menu"
              aria-label={menu ? 'Cerrar el menú' : 'Abrir el menú'}
              className="grid size-10 place-items-center rounded-full bg-white/[0.06] text-ink transition hover:bg-white/[0.11] lg:hidden"
            >
              <Icon icon={menu ? I.close : I.menu} size={20} />
            </button>
          </div>
        </div>

        <div id="del-menu" hidden={!menu} className="border-t border-line px-3 pb-4 pt-2 lg:hidden">
          <nav aria-label="Menú" className="flex flex-col">
            {NAV.map(n => (
              <Link
                key={n.href}
                href={to(n.href)}
                aria-current={isOn(n.href) ? 'page' : undefined}
                className="flex items-center justify-between rounded-2xl px-3 py-3.5 font-display text-[24px] font-bold tracking-[-0.03em] text-ink hover:bg-white/[0.06] aria-[current=page]:text-lime"
              >
                <span>
                  {n.label}
                  {n.href === '/cursos/' && (
                    <>
                      {' '}
                      <span className="ml-1.5 align-middle font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-lime">Pronto</span>
                    </>
                  )}
                </span>
                <span className="text-mute">
                  <Icon icon={I.arrowRight} size={20} />
                </span>
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-wrap gap-2 px-1">
            {cta(false)}
            {account}
            <a href="https://www.instagram.com/eldesarrollador.ai/" target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
              <Icon icon={I.instagram} size={17} />
              Instagram
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
