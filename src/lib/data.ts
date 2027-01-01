import videosRaw from '@/data/videos.lite.json';
import temasRaw from '@/data/temas.json';
import catsRaw from '@/data/cats.json';
import type { Cat, Tema, Video } from './video';

export * from './video';

export const videos = videosRaw as Video[];
export const temas = temasRaw as Tema[];
export const cats = catsRaw as Cat[];

export const temaBySlug = new Map(temas.map(t => [t.slug, t]));
export const catBySlug = new Map(cats.map(c => [c.slug, c]));
export const temaName = (slug: string) => temaBySlug.get(slug)?.name ?? slug;
