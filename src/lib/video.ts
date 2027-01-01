// Tipos y utilidades sin datos: lo pueden importar los componentes del navegador sin cargar las listas completas.
export type Video = {
  id: string;
  url: string;
  date: string;
  dateLabel: string;
  fmt: 'reel' | 'carrusel' | 'imagen';
  serie: string;
  cat: string;
  title: string;
  summary: string;
  temas: string[];
  likes: number;
  page?: string;
  pageTitle?: string;
};

export type TemaPage = { path: string; title: string; kind: string; date?: string };
export type Tema = { slug: string; name: string; cat: string; videos: number; pages: TemaPage[] };
export type Cat = { slug: string; name: string; desc: string; img: string };
export type TemaRef = { slug: string; name: string };

export const FMT_LABEL: Record<string, string> = { reel: 'Reel', carrusel: 'Carrusel', imagen: 'Imagen' };
export const thumb = (id: string) => `/ig/t/${id}.webp`;
export const byLikes = (a: Video, b: Video) => b.likes - a.likes;
export const byDate = (a: Video, b: Video) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
