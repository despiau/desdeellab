import Link from 'next/link';
import Lock from './Lock';
import { MODULOS } from '@/lib/curso';

/** Los seis módulos de un vistazo: caben en la primera pantalla del teléfono. Cada uno baja a sus videos. */
export default function ModuleGrid({ base = '', className = '', eager = false }: { base?: string; className?: string; eager?: boolean }) {
  return (
    <ol className={`grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 ${className}`}>
      {MODULOS.map(m => (
        <li key={m.n}>
          <Link
            href={`${base}#modulo-${m.n}`}
            className="group relative isolate flex aspect-[1.36] flex-col justify-end overflow-hidden rounded-[20px] border border-line bg-[#070d11] p-3.5 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-lime/50 sm:aspect-[1.12] sm:rounded-3xl sm:p-4 lg:p-5"
          >
            {/* la imagen ocupa la parte de arriba y se funde con la tarjeta: el texto nunca la tapa */}
            <span aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 block h-[74%] overflow-hidden">
              <img
                src={m.img}
                alt=""
                width={960}
                height={600}
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
                className={`size-full object-cover transition-transform duration-500 group-hover:scale-105 ${m.abierto ? '' : 'saturate-[0.8]'}`}
              />
              <span className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_34%,rgb(7_13_17/0.72)_66%,rgb(7_13_17)_97%)]" />
            </span>
            <span className={`tag absolute right-2.5 top-2.5 !px-2.5 !py-[5px] !text-[10.5px] sm:right-3.5 sm:top-3.5 ${m.abierto ? 'tag-solid' : '!bg-[rgb(5_8_10/0.86)]'}`}>
              {!m.abierto && <Lock size={10} />}
              {m.abierto ? 'Abierto' : 'Pronto'}
            </span>
            <span className="font-mono text-[11.5px] font-medium uppercase tracking-[0.1em] text-lime">Módulo {m.n}</span>
            <span className="mt-1 block font-display text-[15.5px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[18px] lg:text-[21px]">{m.title}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
