import type { MetadataRoute } from 'next';
import { temas } from '@/lib/data';
import { protocolos } from '@/lib/protocolos';
import { legacy, listed } from '@/lib/legacy';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const today = new Date().toISOString().slice(0, 10);
  const u = (path: string, priority: number, lastModified = today) => ({ url: `${SITE.url}${path}`, lastModified, priority });
  return [
    u('/', 1),
    u('/cursos/', 0.9),
    u('/videos/', 0.9),
    u('/peptidos/', 0.8),
    u('/protocolos/', 0.8),
    u('/estudios/', 0.7),
    u('/herramientas/', 0.7),
    u('/noticias/', 0.6),
    u('/fuentes/', 0.5),
    u('/privacidad/', 0.2),
    ...temas.map(t => u(`/peptidos/${t.slug}/`, 0.7)),
    ...protocolos.map(p => u(`/protocolos/${p.slug}/`, 0.8)),
    ...legacy.filter(listed).map(p => u(p.path, p.section === 'estudios' || p.section === 'guias' ? 0.7 : 0.5, p.date || today)),
  ];
}
