import Link from 'next/link';
import Icon from './Icon';
import Logo from './Logo';
import { instagram } from '@/lib/icons';
import { SITE } from '@/lib/site';

const COLS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: 'Explorar',
    links: [
      { href: '/videos/', label: 'Todos los videos' },
      { href: '/peptidos/', label: 'Péptidos por tema' },
      { href: '/protocolos/', label: 'Protocolos de etiqueta' },
      { href: '/estudios/', label: 'Explicaciones escritas' },
      { href: '/herramientas/', label: 'Herramientas' },
    ],
  },
  {
    title: 'Curso',
    links: [
      { href: '/cursos/', label: 'Curso básico de péptidos' },
      { href: '/cursos/basico/', label: 'Lecciones del preview' },
      { href: '/#libro', label: 'El libro, pronto' },
      { href: '/cursos/cuenta/', label: 'Mi cuenta' },
    ],
  },
  {
    title: 'Al día',
    links: [
      { href: '/noticias/', label: 'Noticias' },
      { href: '/fuentes/', label: 'Fuentes de cada video' },
      { href: '/podcast/maldonado/', label: 'Podcast con el Dr. Maldonado' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-[rgb(3_8_13/0.55)]">
      <div className="wrap grid gap-12 py-14 md:grid-cols-[1.3fr_2fr] md:py-20">
        <div>
          <Link href="/" aria-label="Desde El Lab, inicio" className="inline-flex rounded-full">
            <Logo width={56} />
          </Link>
          <p className="mt-5 max-w-[34ch] text-[15.5px] leading-relaxed text-mute">
            Péptidos explicados en español, con el estudio detrás de cada dato. Por {SITE.author}, El Desarrollador.
          </p>
          <a href={SITE.instagram} target="_blank" rel="noopener" className="btn btn-ghost btn-sm mt-6">
            <Icon icon={instagram} size={17} />@{SITE.handle}
          </a>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          {COLS.map(c => (
            <nav key={c.title} aria-label={c.title}>
              <p className="kicker">{c.title}</p>
              <ul className="mt-4 space-y-3">
                {c.links.map(l => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-[15.5px] text-soft transition-colors hover:text-lime">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="wrap flex flex-col gap-3 py-6 text-[13.5px] leading-relaxed text-mute md:flex-row md:items-center md:justify-between">
          <p className="max-w-[70ch]">
            Contenido educativo. No es indicación médica ni sustituye una consulta con tu médico.
          </p>
          <p className="flex flex-none gap-5">
            <Link href="/privacidad/" className="transition-colors hover:text-lime">
              Privacidad
            </Link>
            <span>© {new Date().getFullYear()} Desde El Lab</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
