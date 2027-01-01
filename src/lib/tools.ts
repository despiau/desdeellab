// Herramientas y guías, con el texto que ya tenía cada página (solo servidor).
import * as I from './icons';
import { legacyByPath } from './legacy';

const d = (path: string) => legacyByPath.get(path)?.desc ?? '';
const t = (path: string) => legacyByPath.get(path)?.h1 ?? '';

export const TOOLS = [
  { href: '/herramientas/reconstitucion/', icon: I.calculator },
  { href: '/herramientas/vida-media/', icon: I.timer },
  { href: '/herramientas/dosis-estudios/', icon: I.chart },
].map(x => ({ ...x, title: t(x.href), desc: d(x.href) }));

export const GUIDES = ['/guias/unidades-y-miligramos/', '/guias/como-se-fabrica-un-peptido/', '/guias/dejar-el-tratamiento/'].map(href => ({
  href,
  title: t(href),
  desc: d(href),
}));
