'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import Modal from './Modal';
import Icon from './Icon';
import { useUI } from './UI';
import * as I from '@/lib/icons';
import { medir } from '@/lib/medir';
import { fold } from '@/lib/site';
import type { Video } from '@/lib/video';
import entriesRaw from '@/data/search.json';
import temasRaw from '@/data/temas.json';

type Entry = { t: string; u: string; k: string; x: string };
const entries = entriesRaw as Entry[];

const KIND: Record<string, { label: string; icon: I.IconData; boost: number }> = {
  Tema: { label: 'Péptido o tema', icon: I.molecules, boost: 5 },
  Curso: { label: 'Curso', icon: I.student, boost: 3 },
  Sección: { label: 'Sección', icon: I.grid, boost: 2 },
  Herramienta: { label: 'Herramienta', icon: I.calculator, boost: 2 },
  Estudio: { label: 'Explicación', icon: I.book, boost: 2 },
  Guía: { label: 'Guía', icon: I.book, boost: 2 },
  Comparativa: { label: 'Comparativa', icon: I.chart, boost: 2 },
  Protocolo: { label: 'Protocolo', icon: I.book, boost: 1 },
  Molécula: { label: 'Molécula', icon: I.molecules, boost: 1 },
  Podcast: { label: 'Podcast', icon: I.video, boost: 1 },
  Video: { label: 'Video', icon: I.play, boost: 0 },
  Noticias: { label: 'Noticias', icon: I.news, boost: 0 },
  Fuentes: { label: 'Fuentes', icon: I.link, boost: 0 },
};

const SUGGEST = (temasRaw as { slug: string; name: string; videos: number }[])
  .slice()
  .sort((a, b) => b.videos - a.videos)
  .slice(0, 10);

function rank(q: string): Entry[] {
  const toks = fold(q).split(/\s+/).filter(Boolean);
  if (!toks.length) return [];
  const out: { e: Entry; s: number }[] = [];
  for (const e of entries) {
    const t = fold(e.t);
    let s = KIND[e.k]?.boost ?? 0;
    let ok = true;
    for (const tok of toks) {
      if (!e.x.includes(tok)) {
        ok = false;
        break;
      }
      s += t.startsWith(tok) ? 6 : t.includes(tok) ? 3 : 1;
    }
    if (ok) out.push({ e, s });
  }
  return out
    .sort((a, b) => b.s - a.s)
    .slice(0, 16)
    .map(o => o.e);
}

/** Buscador de todo el sitio: videos, péptidos, explicaciones, herramientas y el curso. */
export default function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { openVideo } = useUI();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const results = useMemo(() => rank(q), [q]);
  const anotada = useRef('');

  /** Anota lo que se buscó, una vez por palabra, y aparte lo que no encontró nada. Un email o un número largo no se guarda. */
  const anotar = () => {
    const s = q.trim().toLowerCase().slice(0, 60);
    if (s.length < 3 || s === anotada.current || s.includes('@') || /\d{6}/.test(s)) return;
    anotada.current = s;
    medir(results.length ? 'search' : 'busqueda_sin_resultado', { search_term: s });
  };
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(anotar, 1200);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, open]);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
    }
  }, [open]);
  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  async function go(e: Entry) {
    anotar();
    medir('select_content', { content_type: 'buscador', content_id: e.t });
    onClose();
    const m = e.u.match(/^\/videos\/\?v=(.+)$/);
    if (m) {
      const all = (await import('@/data/videos.lite.json')).default as Video[];
      const v = all.find(x => x.id === m[1]);
      if (v) return openVideo(v);
    }
    router.push(e.u);
  }

  function onKey(ev: React.KeyboardEvent) {
    if (!results.length) return;
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      setActive(a => (a + 1) % results.length);
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      setActive(a => (a - 1 + results.length) % results.length);
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      go(results[active]);
    }
  }

  return (
    <Modal open={open} onClose={onClose} label="Buscar en Desde El Lab" className="modal-top">
      <div className="flex w-full flex-col overflow-hidden border-line-2 bg-panel shadow-[0_40px_120px_-20px_rgb(0_0_0/0.9)] max-sm:h-dvh sm:max-h-[74vh] sm:w-[640px] sm:rounded-[24px] sm:border">
        <div className="flex items-center gap-3 border-b border-line px-4 sm:px-5">
          <span className="text-mute">
            <Icon icon={I.search} size={22} />
          </span>
          <input
            autoFocus
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={onKey}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Busca un péptido, un estudio o una duda"
            aria-label="Buscar"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="del-search-list"
            aria-activedescendant={results.length ? `del-sr-${active}` : undefined}
            className="h-[62px] min-w-0 flex-1 bg-transparent text-[17.5px] text-ink placeholder:text-mute focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="button" onClick={onClose} className="btn btn-ghost btn-sm" aria-label="Cerrar el buscador">
            <span className="max-sm:hidden">Esc</span>
            <span className="sm:hidden">Cerrar</span>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 sm:p-2.5">
          {q.trim() === '' ? (
            <div className="p-3">
              <p className="kicker">Temas con más videos</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGEST.map(t => (
                  <button
                    key={t.slug}
                    type="button"
                    className="chip"
                    onClick={() => {
                      onClose();
                      router.push(`/peptidos/${t.slug}/`);
                    }}
                  >
                    {t.name}
                    <span className="n">{t.videos}</span>
                  </button>
                ))}
              </div>
              <p className="mt-6 text-[14.5px] text-mute">
                Escribe un nombre (retatrutida, BPC-157), un tema (reconstitución, FDA) o una pregunta corta.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="p-5 text-center">
              <p className="font-display text-[20px] font-bold tracking-[-0.02em]">Nada con «{q.trim()}»</p>
              <p className="mt-1.5 text-[15px] text-mute">Prueba con el nombre del péptido o con menos palabras.</p>
            </div>
          ) : (
            <ul ref={list} id="del-search-list" role="listbox" aria-label="Resultados">
              {results.map((e, i) => {
                const k = KIND[e.k] ?? KIND.Video;
                const on = i === active;
                return (
                  <li key={e.u} id={`del-sr-${i}`} role="option" aria-selected={on}>
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => go(e)}
                      onMouseMove={() => setActive(i)}
                      className={`flex w-full items-center gap-3.5 rounded-2xl px-3 py-2.5 text-left transition-colors ${on ? 'bg-white/[0.08]' : ''}`}
                    >
                      <span className={`grid size-10 flex-none place-items-center rounded-xl ${on ? 'bg-lime text-lime-ink' : 'bg-white/[0.06] text-soft'}`}>
                        <Icon icon={k.icon} size={19} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15.5px] font-medium leading-snug text-ink">{e.t}</span>
                        <span className="kicker mt-0.5 block text-[11px]">{k.label}</span>
                      </span>
                      <span className={`text-mute transition-opacity ${on ? 'opacity-100' : 'opacity-0'}`}>
                        <Icon icon={I.arrowRight} size={18} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center gap-4 border-t border-line px-5 py-2.5 text-[12.5px] text-mute max-sm:hidden">
          <span><kbd className="kbd">↑</kbd> <kbd className="kbd">↓</kbd> moverte</span>
          <span><kbd className="kbd">Enter</kbd> abrir</span>
          <span className="ml-auto">Videos, péptidos, explicaciones y herramientas</span>
        </div>
      </div>
    </Modal>
  );
}
