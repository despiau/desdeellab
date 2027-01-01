import Link from 'next/link';
import type { ReactNode } from 'react';
import Icon from './Icon';
import Reveal from './Reveal';
import { arrowRight } from '@/lib/icons';

export type IndexItem = { href: string; title: string; desc?: string; tag?: string; meta?: string };

/** Página de índice: un título y una lista clara de enlaces. La usan Explicaciones, Noticias y Fuentes. */
export default function SectionIndex({
  kicker,
  title,
  lead,
  groups,
  children,
}: {
  kicker: string;
  title: string;
  lead: ReactNode;
  groups: { name?: string; items: IndexItem[] }[];
  children?: ReactNode;
}) {
  return (
    <div className="wrap pb-10 pt-[112px] md:pt-[140px]">
      <header className="max-w-[760px]">
        <p className="kicker kicker-lime">{kicker}</p>
        <h1 className="h-display mt-3.5 text-[clamp(40px,6.4vw,78px)]">{title}</h1>
        <p className="lead mt-4">{lead}</p>
      </header>
      {children}
      {groups.map((g, gi) => (
        <section key={g.name ?? gi} className="mt-12">
          {g.name && (
            <h2 className="flex items-baseline gap-3 font-display text-[clamp(24px,3vw,32px)] font-bold tracking-[-0.03em]">
              {g.name}
              <span className="font-mono text-[13px] font-medium text-mute">{g.items.length}</span>
            </h2>
          )}
          <ul className={`grid gap-3 md:grid-cols-2 ${g.name ? 'mt-5' : ''}`}>
            {g.items.map((it, i) => (
              <Reveal as="li" key={it.href} delay={(i % 2) * 50}>
                <Link href={it.href} className="group flex h-full items-start gap-4 rounded-3xl border border-line bg-surface p-5 transition duration-300 hover:-translate-y-0.5 hover:border-lime/40 sm:p-6">
                  <span className="min-w-0 flex-1">
                    {(it.tag || it.meta) && (
                      <span className="flex flex-wrap items-center gap-2.5">
                        {it.tag && <span className="tag tag-lime">{it.tag}</span>}
                        {it.meta && <span className="kicker text-[11.5px]">{it.meta}</span>}
                      </span>
                    )}
                    <span className={`block font-display text-[20px] font-bold leading-[1.15] tracking-[-0.02em] transition-colors group-hover:text-lime sm:text-[22px] ${it.tag || it.meta ? 'mt-3' : ''}`}>
                      {it.title}
                    </span>
                    {it.desc && <span className="mt-2 line-clamp-2 text-[15px] leading-snug text-mute">{it.desc}</span>}
                  </span>
                  <span className="mt-1 flex-none text-mute transition group-hover:translate-x-1 group-hover:text-lime">
                    <Icon icon={arrowRight} size={20} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
