import Link from 'next/link';
import type { Metadata } from 'next';
import Icon from '@/components/Icon';
import Reveal from '@/components/Reveal';
import FinalCTA from '@/components/FinalCTA';
import * as I from '@/lib/icons';
import { GUIDES, TOOLS } from '@/lib/tools';

export const metadata: Metadata = {
  title: 'Herramientas: calculadora de reconstitución, vida media y dosis de los estudios',
  description: 'Tres herramientas de Desde El Lab para no adivinar: calculadora de reconstitución, comparador de vida media y las dosis que usó cada estudio.',
  alternates: { canonical: '/herramientas/' },
};

export default function Page() {
  return (
    <>
      <div className="wrap pb-10 pt-[112px] md:pt-[140px]">
        <header className="max-w-[760px]">
          <p className="kicker kicker-lime">Herramientas</p>
          <h1 className="h-display mt-3.5 text-[clamp(40px,6.4vw,78px)]">Las cuentas, ya hechas.</h1>
          <p className="lead mt-4">Tres herramientas para no adivinar. Funcionan en el teléfono y no piden registro. Solo hacen la cuenta: no recomiendan cuánto usar.</p>
        </header>
        <ul className="mt-11 grid gap-3.5 md:grid-cols-3">
          {TOOLS.map((t, i) => (
            <Reveal as="li" key={t.href} delay={i * 70}>
              <Link href={t.href} className="group flex h-full flex-col rounded-3xl border border-line bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-lime/40 sm:p-7">
                <span className="grid size-14 place-items-center rounded-2xl bg-lime/[0.12] text-lime transition-colors group-hover:bg-lime group-hover:text-lime-ink">
                  <Icon icon={t.icon} size={27} />
                </span>
                <span className="mt-6 block font-display text-[25px] font-bold leading-[1.08] tracking-[-0.03em]">{t.title}</span>
                <span className="mt-2.5 block text-[15.5px] leading-snug text-mute">{t.desc}</span>
                <span className="mt-auto flex items-center gap-2 pt-7 text-[15.5px] font-semibold text-lime">
                  Abrir
                  <span className="transition-transform group-hover:translate-x-1">
                    <Icon icon={I.arrowRight} size={18} />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>

        <h2 className="mt-16 font-display text-[clamp(24px,3vw,32px)] font-bold tracking-[-0.03em]">Guías para entender los números</h2>
        <ul className="mt-5 grid gap-3 md:grid-cols-3">
          {GUIDES.map(m => (
            <li key={m.href}>
              <Link href={m.href} className="group block h-full rounded-3xl border border-line bg-surface p-5 transition hover:border-lime/40">
                <span className="tag tag-lime">Guía</span>
                <span className="mt-3 block font-display text-[20px] font-bold leading-tight tracking-[-0.02em] group-hover:text-lime">{m.title}</span>
                <span className="mt-1.5 block text-[15px] leading-snug text-mute">{m.desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <FinalCTA origen="herramientas-final" />
    </>
  );
}
