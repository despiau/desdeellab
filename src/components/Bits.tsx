'use client';

// Piezas pequeñas que necesitan el navegador: botones que abren el buscador o el aviso.
import type { ReactNode } from 'react';
import Icon from './Icon';
import { Rotate } from './Lazy';
import { useUI } from './UI';
import { search as searchIcon } from '@/lib/icons';

export function WaitlistButton({
  origen,
  className = 'btn btn-lime',
  children,
}: {
  origen: string;
  className?: string;
  children: ReactNode;
}) {
  const { openWaitlist } = useUI();
  return (
    <button type="button" className={className} onClick={() => openWaitlist(origen)}>
      {children}
    </button>
  );
}

/** Barra de búsqueda grande: abre el buscador del sitio. Los ejemplos rotan para enseñar qué se puede buscar. */
export function SearchTrigger({ examples, className = '' }: { examples: string[]; className?: string }) {
  const { openSearch } = useUI();
  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label="Buscar en todo el sitio"
      className={`group flex h-[68px] w-full items-center gap-3.5 rounded-full border border-line-2 bg-white/[0.04] pl-6 pr-2.5 text-left transition hover:border-white/30 hover:bg-white/[0.07] ${className}`}
    >
      <span className="text-lime">
        <Icon icon={searchIcon} size={24} />
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-[0.35em] overflow-hidden whitespace-nowrap text-[18px] text-mute sm:text-[19px]">
        <span className="flex-none">Busca</span>
        <Rotate texts={examples} className="text-ink font-medium" />
      </span>
      <span className="btn btn-lime btn-sm flex-none max-xs:hidden">Buscar</span>
    </button>
  );
}
