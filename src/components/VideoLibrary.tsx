'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon';
import VideoCard from './VideoCard';
import { useUI } from './UI';
import * as I from '@/lib/icons';
import { CAT_ICON } from '@/lib/cats';
import { byDate, byLikes, cats, FMT_LABEL, temas, temaBySlug, videos, type Video } from '@/lib/data';
import { fold } from '@/lib/site';

const PATH = '/videos/';
const SERIES = ['Explicación', 'Dato rápido', 'Noticias', 'Entrevista', 'Mi experiencia', 'Anuncio'];
const FMTS = ['reel', 'carrusel', 'imagen'];
const CAT_NAME = new Map(cats.map(c => [c.slug, c.name]));

/** Texto de búsqueda de cada video (sin acentos), calculado una vez. */
const HAY = new Map(
  videos.map(v => [
    v.id,
    fold([v.title, v.summary, v.serie, CAT_NAME.get(v.cat) ?? '', ...v.temas.map(t => temaBySlug.get(t)?.name ?? t)].join(' ')),
  ])
);
const CAT_COUNT = new Map(cats.map(c => [c.slug, videos.filter(v => v.cat === c.slug).length]));

type P = { q: string; cat: string; tema: string; serie: string; fmt: string; orden: string; v: string };
const read = (sp: URLSearchParams | null): P => ({
  q: sp?.get('q') ?? '',
  cat: sp?.get('cat') ?? '',
  tema: sp?.get('tema') ?? '',
  serie: sp?.get('serie') ?? '',
  fmt: sp?.get('fmt') ?? '',
  orden: sp?.get('orden') === 'likes' ? 'likes' : '',
  v: sp?.get('v') ?? '',
});

function filter(p: P, q: string): Video[] {
  const toks = fold(q).split(/\s+/).filter(Boolean);
  const out = videos.filter(v => {
    if (p.cat && v.cat !== p.cat) return false;
    if (p.tema && !v.temas.includes(p.tema)) return false;
    if (p.serie && v.serie !== p.serie) return false;
    if (p.fmt && v.fmt !== p.fmt) return false;
    if (toks.length) {
      const h = HAY.get(v.id)!;
      for (const t of toks) if (!h.includes(t)) return false;
    }
    return true;
  });
  return out.sort(p.orden === 'likes' ? byLikes : byDate);
}

/** Versión sin parámetros: es lo que queda escrito en el HTML (y lo que leen los buscadores). */
export function VideoLibraryStatic() {
  return <View sp={null} />;
}

/** La biblioteca: todos los videos de Instagram con buscador, temas y filtros. El estado vive en la URL. */
export default function VideoLibrary() {
  const sp = useSearchParams();
  return <View sp={sp} />;
}

function View({ sp }: { sp: URLSearchParams | null }) {
  const router = useRouter();
  const { openVideo, closeVideo } = useUI();
  const p = useMemo(() => read(sp), [sp]);
  const [q, setQ] = useState(p.q);
  const pushed = useRef(false);
  const live = sp !== null;

  const go = useCallback(
    (patch: Partial<P>, mode: 'replace' | 'push' = 'replace') => {
      if (!live) return;
      const next = new URLSearchParams(sp!.toString());
      for (const [k, val] of Object.entries(patch)) {
        if (val) next.set(k, val);
        else next.delete(k);
      }
      const qs = next.toString();
      const url = qs ? `${PATH}?${qs}` : PATH;
      if (mode === 'push') router.push(url, { scroll: false });
      else router.replace(url, { scroll: false });
    },
    [live, router, sp]
  );

  // El texto se escribe al instante y pasa a la URL con un pequeño retraso.
  useEffect(() => setQ(p.q), [p.q]);
  useEffect(() => {
    if (!live || q === p.q) return;
    const t = window.setTimeout(() => go({ q: q.trim() ? q : '' }), 260);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  // ?v=ID abre el visor; al quitarlo (botón Atrás), se cierra.
  useEffect(() => {
    if (!live) return;
    if (p.v) {
      const v = videos.find(x => x.id === p.v);
      if (v)
        openVideo(v, () => {
          if (pushed.current) {
            pushed.current = false;
            router.back();
          } else go({ v: '' });
        });
    } else {
      pushed.current = false;
      closeVideo(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.v, live]);

  const list = useMemo(() => filter(p, q), [p, q]);
  const sub = useMemo(() => {
    if (!p.cat) return [];
    return temas
      .filter(t => t.cat === p.cat)
      .map(t => ({ ...t, n: videos.filter(v => v.cat === p.cat && v.temas.includes(t.slug)).length }))
      .filter(t => t.n > 0)
      .sort((a, b) => b.n - a.n);
  }, [p.cat]);
  const active = !!(p.cat || p.tema || p.serie || p.fmt || q.trim());
  const extra = (p.serie ? 1 : 0) + (p.fmt ? 1 : 0);

  return (
    <div className="wrap pb-24 pt-[112px] md:pt-[140px]">
      <header className="max-w-[760px]">
        <p className="kicker kicker-lime">Biblioteca</p>
        <h1 className="h-display mt-3.5 text-[clamp(40px,6.4vw,78px)]">Todos los videos.</h1>
        <p className="lead mt-4">
          Los {videos.length} videos de Desde El Lab en Instagram, ordenados por tema. Busca un péptido o una duda, míralo aquí y
          lee la explicación con sus fuentes.
        </p>
      </header>

      {/* Barra que se queda arriba: buscar, ordenar y más filtros */}
      <div className="sticky top-[78px] z-30 -mx-3 mt-9 rounded-[28px] border border-line bg-[rgb(9_10_10/0.86)] p-2.5 backdrop-blur-xl sm:mx-0">
        <div className="flex items-center gap-2">
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">Buscar en los videos</span>
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mute">
              <Icon icon={I.search} size={20} />
            </span>
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              placeholder="Busca: retatrutida, dosis, FDA…"
              className="field !min-h-[50px] !pl-12 !pr-11 [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button type="button" onClick={() => setQ('')} aria-label="Borrar la búsqueda" className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-mute hover:bg-white/10 hover:text-ink">
                <Icon icon={I.close} size={18} />
              </button>
            )}
          </label>
          <div role="group" aria-label="Orden" className="flex flex-none rounded-full bg-white/[0.06] p-1 max-sm:hidden">
            {[
              { k: '', label: 'Recientes' },
              { k: 'likes', label: 'Más me gusta' },
            ].map(o => (
              <button key={o.k} type="button" aria-pressed={p.orden === o.k} onClick={() => go({ orden: o.k })} className="rounded-full px-3.5 py-2.5 text-[14px] font-medium text-soft transition aria-pressed:bg-white/[0.13] aria-pressed:text-ink">
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div className="no-scrollbar -mx-2.5 mt-2.5 flex gap-2 overflow-x-auto px-2.5 pb-0.5">
          <button type="button" className="chip flex-none" aria-pressed={!p.cat} onClick={() => go({ cat: '', tema: '' })}>
            Todo <span className="n">{videos.length}</span>
          </button>
          {cats.map(c => (
            <button key={c.slug} type="button" className="chip flex-none" aria-pressed={p.cat === c.slug} onClick={() => go({ cat: p.cat === c.slug ? '' : c.slug, tema: '' })}>
              <Icon icon={CAT_ICON[c.slug]} size={16} />
              {c.name} <span className="n">{CAT_COUNT.get(c.slug)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Temas de la categoría elegida y filtros secundarios */}
      <div className="mt-5 flex flex-col gap-4">
        {sub.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="kicker mr-1">Tema</span>
            {sub.map(t => (
              <button key={t.slug} type="button" className="chip" aria-pressed={p.tema === t.slug} onClick={() => go({ tema: p.tema === t.slug ? '' : t.slug })}>
                {t.name} <span className="n">{t.n}</span>
              </button>
            ))}
          </div>
        )}

        <details className="group" open={extra > 0 || undefined}>
          <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-full py-1 text-[14.5px] font-medium text-soft hover:text-ink [&::-webkit-details-marker]:hidden">
            <Icon icon={I.filter} size={17} />
            Más filtros{extra > 0 ? ` (${extra})` : ''}
            <span className="transition-transform group-open:rotate-180">
              <Icon icon={I.chevronDown} size={16} />
            </span>
          </summary>
          <div className="mt-3 grid gap-4 rounded-3xl border border-line bg-surface p-4 sm:grid-cols-2 sm:p-5">
            <div>
              <p className="kicker">Tipo de video</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {SERIES.map(s => (
                  <button key={s} type="button" className="chip" aria-pressed={p.serie === s} onClick={() => go({ serie: p.serie === s ? '' : s })}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="kicker">Formato</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {FMTS.map(f => (
                  <button key={f} type="button" className="chip" aria-pressed={p.fmt === f} onClick={() => go({ fmt: p.fmt === f ? '' : f })}>
                    {FMT_LABEL[f]}
                  </button>
                ))}
              </div>
              <div className="mt-4 sm:hidden">
                <p className="kicker">Orden</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button type="button" className="chip" aria-pressed={p.orden === ''} onClick={() => go({ orden: '' })}>
                    Recientes
                  </button>
                  <button type="button" className="chip" aria-pressed={p.orden === 'likes'} onClick={() => go({ orden: 'likes' })}>
                    Más me gusta
                  </button>
                </div>
              </div>
            </div>
          </div>
        </details>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-live="polite">
          <p className="text-[15px] text-mute">
            <span className="font-semibold text-ink">{list.length}</span> {list.length === 1 ? 'video' : 'videos'}
            {p.cat ? ` en ${CAT_NAME.get(p.cat)}` : ''}
            {p.tema ? ` sobre ${temaBySlug.get(p.tema)?.name ?? p.tema}` : ''}
            {q.trim() ? ` con «${q.trim()}»` : ''}
          </p>
          {p.tema && !p.cat && (
            <button type="button" className="chip is-on" onClick={() => go({ tema: '' })}>
              {temaBySlug.get(p.tema)?.name ?? p.tema}
              <Icon icon={I.close} size={14} />
            </button>
          )}
          {active && (
            <button
              type="button"
              className="link-u text-[14.5px] text-soft"
              onClick={() => {
                setQ('');
                go({ q: '', cat: '', tema: '', serie: '', fmt: '' });
              }}
            >
              Quitar filtros
            </button>
          )}
        </div>
      </div>

      {list.length > 0 ? (
        <ul className="mt-7 grid grid-cols-2 gap-x-3.5 gap-y-9 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
          {list.map((v, i) => (
            <li key={v.id}>
              <VideoCard
                video={v}
                priority={i < 4}
                meta={p.orden === 'likes' ? `${v.likes.toLocaleString('en-US')} me gusta` : undefined}
                onOpen={
                  live
                    ? vid => {
                        pushed.current = true;
                        go({ v: vid.id }, 'push');
                      }
                    : undefined
                }
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 rounded-3xl border border-dashed border-line-2 px-6 py-16 text-center">
          <p className="font-display text-[26px] font-bold tracking-[-0.03em]">Nada con esos filtros.</p>
          <p className="mx-auto mt-2 max-w-[44ch] text-[16px] text-mute">Prueba con el nombre del péptido solo, o quita un filtro.</p>
          <button
            type="button"
            className="btn btn-lime mt-6"
            onClick={() => {
              setQ('');
              go({ q: '', cat: '', tema: '', serie: '', fmt: '' });
            }}
          >
            Ver todos los videos
          </button>
        </div>
      )}
    </div>
  );
}
