// Contenido de las lecciones abiertas (lo genera scripts/lecciones.py a partir de legacy/cursos/basico). Solo para el servidor: pesa.
import raw from '@/data/lecciones.json';

export type Pregunta = { k: string; c: string; q: string; o: { i: string; t: string }[]; por: string };
export type LeccionFull = {
  slug: string;
  h1: string;
  desc: string;
  titulo: string;
  fecha: string;
  min: number;
  video: string;
  poster: string;
  obj: string[];
  datos: string;
  hoja: string;
  gl: [string, string][];
  quiz: Pregunta[];
  fuentes: string;
  texto: string[];
  estilos: string;
};

export const lecciones = raw as unknown as LeccionFull[];
