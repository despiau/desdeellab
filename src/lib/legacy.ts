// Las páginas que ya existían en el sitio (estudios, fuentes, noticias, guías, lecciones...). Solo para el servidor: pesa mucho.
import raw from '@/data/legacy.json';

export type Legacy = {
  path: string;
  title: string;
  h1: string;
  desc: string;
  og: string;
  noindex: boolean;
  section: string;
  kind: string;
  index: boolean;
  styles: string;
  html: string;
  scripts: string[];
  ext: string[];
  temas: string[];
  date: string;
};

export const legacy = raw as Legacy[];

/** Direcciones que repiten otra página (se conservan porque hay enlaces viejos que llegan a ellas). */
export const ALIAS: Record<string, string> = {
  '/noticias/hoy/': '/noticias/2026-11-29-duales-glucagon-higado-graso-glp1-animo-tirzepatida-fibrilacion/',
};
/** Las que se listan y se indexan: ni privadas ni repetidas. */
export const listed = (p: Legacy) => !p.noindex && !ALIAS[p.path];
export const legacyByPath = new Map(legacy.map(p => [p.path, p]));
export const bySection = (s: string) => legacy.filter(p => p.section === s && !p.index && listed(p));

const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export function fecha(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  return m ? `${+m[3]} ${MES[+m[2] - 1]} ${m[1]}` : '';
}
