import raw from '@/data/protocolos.json';

/** Protocolos de etiqueta: solo medicamentos aprobados por la FDA. Todo número sale de la etiqueta enlazada en `src`. */
export type Protocolo = {
  slug: string;
  tema: string;
  name: string;
  brand: string;
  maker: string;
  kind: 'semanal' | 'diaria' | 'demanda';
  unit: string;
  para: string;
  noPara?: string;
  nota: string;
  /** Los que suben por escalones de 4 semanas. `targets` y `best` son posiciones dentro de `ladder`. */
  ladder?: number[];
  targets?: number[];
  best?: number;
  /** Los que llevan una sola dosis. */
  dosis?: string;
  envase?: { big: string; x: string };
  formas: string[];
  olvido?: string[];
  no: string[];
  aviso?: string;
  vigila: string[];
  extra?: { t: string; x: string }[];
  src: { t: string; rev: string; url: string };
};
export type SinProtocolo = { n: string; st: string; g: number; x: string; href: string };

export const protocolos = raw.aprobados as Protocolo[];
export const sinProtocolo = raw.sin as SinProtocolo[];
export const protoBySlug = new Map(protocolos.map(p => [p.slug, p]));
export const protoByTema = new Map(protocolos.map(p => [p.tema, p]));

export const FREC: Record<Protocolo['kind'], string> = { semanal: 'Una vez por semana', diaria: 'Una vez al día', demanda: 'Solo cuando hace falta' };
/** Semanas mínimas en cada escalón, según las etiquetas de los tres que suben por pasos. */
export const SEMANAS = 4;
