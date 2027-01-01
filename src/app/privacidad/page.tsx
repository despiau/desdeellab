import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import NoContar from '@/components/NoContar';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacidad',
  description: 'Qué se guarda cuando usas Desde El Lab, para qué se usa, cómo dejar de contar tus visitas y cómo pedir que se borren tus datos.',
  alternates: { canonical: '/privacidad/' },
};

const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener" className="link-u text-ink">
    {children}
  </a>
);

const PARTES: { title: string; body: ReactNode }[] = [
  {
    title: 'Tu email para los avisos',
    body: (
      <p>
        Si dejas tu email, se guardan el email, la fecha y la parte de la página donde lo escribiste. Se usa para avisarte del
        curso y del libro.
      </p>
    ),
  },
  {
    title: 'Tu cuenta del curso',
    body: (
      <p>
        Si creas una cuenta, se guardan tu email, tu contraseña cifrada y tu nombre, si lo escribes. Hace falta para abrir las
        lecciones. Nadie puede leer tu contraseña, yo tampoco.
      </p>
    ),
  },
  {
    title: 'Las estadísticas de la página',
    body: (
      <>
        <p>
          Uso Google Analytics para saber qué se lee, qué se busca y desde dónde llega la gente. Google recibe la página que viste,
          el tipo de teléfono o computadora y el lugar aproximado, y deja en tu navegador unas cookies que empiezan por{' '}
          <code className="font-mono text-[0.92em] text-ink">_ga</code>. La página no le manda tu nombre ni tu email, y los anuncios
          personalizados están apagados. Si entras desde Europa, no se mide nada hasta que digas que sí.
        </p>
        <p>
          <Ext href="https://policies.google.com/technologies/partner-sites?hl=es">Cómo usa Google estos datos</Ext>
        </p>
        <NoContar />
      </>
    ),
  },
  {
    title: 'Lo que se queda en tu navegador',
    body: <p>Tus apuntes y tus respuestas a las preguntas de cada lección se guardan solo en tu navegador. No se envían a ningún sitio.</p>,
  },
  {
    title: 'Los servicios que usa la página',
    body: (
      <p>
        Los emails, las cuentas y los videos de las lecciones están en Supabase. La página está en GitHub Pages. Cuando tocas «Ver
        aquí» en un video se abre el reproductor de Instagram, y ahí aplican las reglas de Instagram.
      </p>
    ),
  },
  {
    title: 'Para borrar tus datos',
    body: (
      <p>
        Escríbeme un mensaje directo en Instagram, <Ext href={SITE.instagram}>@{SITE.handle}</Ext>, y dime qué email quieres que
        borre de la lista o del curso.
      </p>
    ),
  },
];

export default function Page() {
  return (
    <div className="wrap pb-24 pt-[130px] md:pb-32 md:pt-[180px]">
      <div className="mx-auto max-w-[720px]">
        <p className="kicker kicker-lime">{SITE.name}</p>
        <h1 className="h-display mt-4 text-[clamp(42px,7vw,76px)]">Privacidad</h1>
        <p className="lead mt-5">Qué se guarda cuando usas la página, para qué, y cómo pedir que se borre.</p>
        {PARTES.map(p => (
          <section key={p.title} className="mt-12 border-t border-line pt-7">
            <h2 className="font-display text-[26px] font-bold leading-[1.1] tracking-[-0.03em]">{p.title}</h2>
            <div className="mt-3 space-y-3.5 text-[17px] leading-relaxed text-soft">{p.body}</div>
          </section>
        ))}
        <p className="mt-14 text-[14.5px] text-mute">Actualizada el 1 de enero de 2027.</p>
      </div>
    </div>
  );
}
