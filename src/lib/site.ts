export const SITE = {
  name: 'Desde El Lab',
  url: 'https://desdeellab.com',
  author: 'Luis Despiau',
  handle: 'eldesarrollador.ai',
  instagram: 'https://www.instagram.com/eldesarrollador.ai/',
  description:
    'Péptidos explicados en español, con el estudio detrás de cada dato. Videos, explicaciones, herramientas y el curso básico, que abre pronto.',
};

export const SB = {
  url: 'https://opavafcgbedfyxgyzwzs.supabase.co',
  key: 'sb_publishable_o4h-EpxO6OwGrQRip6i2kQ_Oey6c7t-',
  authKey: 'sb-opavafcgbedfyxgyzwzs-auth-token',
};

export const NAV = [
  { href: '/videos/', label: 'Videos' },
  { href: '/peptidos/', label: 'Péptidos' },
  { href: '/protocolos/', label: 'Protocolos' },
  { href: '/cursos/', label: 'Curso' },
  { href: '/herramientas/', label: 'Herramientas' },
];

/** Cifras que Luis ha dicho en sus propias publicaciones (24 dic 2026). */
export const PROOF = { followers: 31000, videosYear: 100 };

export const fold = (s: string) =>
  (s || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
