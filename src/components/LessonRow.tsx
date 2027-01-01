import Link from 'next/link';
import Icon from './Icon';
import Lock from './Lock';
import * as I from '@/lib/icons';
import { href, type Leccion } from '@/lib/curso';

/** Un video del curso en una fila: con miniatura si ya se puede ver, con candado si abre con el curso. */
export default function LessonRow({ l, current = false, big = false }: { l: Leccion; current?: boolean; big?: boolean }) {
  if (!l.slug)
    return (
      <span className={`flex items-center gap-3 rounded-xl ${big ? 'px-3 py-2.5 sm:px-3.5' : 'px-2 py-[7px]'}`}>
        <span className="grid size-7 flex-none place-items-center rounded-full bg-white/[0.05] text-mute">
          <Lock size={12} />
        </span>
        <span className={`min-w-0 flex-1 leading-snug text-soft ${big ? 'text-[15.5px]' : 'text-[14px]'}`}>
          <span className="mr-2 font-mono text-[12px] text-mute">{l.n}</span>
          {l.title}
        </span>
        <span className="sr-only">Abre con el curso</span>
      </span>
    );
  return (
    <Link
      href={href(l.slug)}
      aria-current={current ? 'page' : undefined}
      className={`group flex items-center gap-3 rounded-xl transition-colors hover:bg-white/[0.06] aria-[current=page]:bg-lime/[0.1] ${big ? 'p-2 sm:gap-4 sm:p-2.5' : 'p-1.5'}`}
    >
      <span className={`relative block flex-none overflow-hidden rounded-[10px] bg-panel ${big ? 'w-[124px] sm:w-[168px]' : 'w-[86px]'}`}>
        <img src={l.img} alt="" width={960} height={540} loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover" />
        <span className={`absolute inset-0 grid place-items-center ${current ? 'bg-black/55' : 'bg-black/20'}`}>
          <span className={`grid place-items-center rounded-full bg-lime text-lime-ink transition-transform duration-300 group-hover:scale-110 ${big ? 'size-9' : 'size-6'}`}>
            <Icon icon={I.play} size={big ? 17 : 12} />
          </span>
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block leading-snug text-ink ${big ? 'font-display text-[17px] font-bold tracking-[-0.02em] sm:text-[20px]' : 'text-[14px] font-medium'}`}>{l.title}</span>
        <span className="mt-0.5 block font-mono text-[11.5px] text-mute">
          {current ? <span className="text-lime">Estás aquí</span> : `${l.n === 'Intro' ? 'Introducción' : l.n} · ${l.min} min`}
        </span>
      </span>
    </Link>
  );
}
