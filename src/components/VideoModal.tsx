'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Modal from './Modal';
import Icon from './Icon';
import * as I from '@/lib/icons';
import { medir } from '@/lib/medir';
import { FMT_LABEL, thumb, type Video } from '@/lib/video';
import temasRaw from '@/data/temas.json';

const TEMA_NAME = new Map((temasRaw as { slug: string; name: string }[]).map(t => [t.slug, t.name]));

/** Visor de un video: lo reproduce aquí (con el reproductor de Instagram) y lleva a lo que hay escrito sobre el tema. */
export default function VideoModal({ video, onClose }: { video: Video | null; onClose: () => void }) {
  const [play, setPlay] = useState(false);
  const [caption, setCaption] = useState<string | null>(null);
  const [last, setLast] = useState<Video | null>(video);
  if (video && video !== last) setLast(video);
  const v = video ?? last;

  useEffect(() => {
    setPlay(false);
    setCaption(null);
    if (video) medir('select_content', { content_type: 'video', content_id: video.title });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video?.id]);

  async function loadCaption() {
    if (!v || caption !== null) return;
    const all = (await import('@/data/captions.json')).default as Record<string, string>;
    setCaption(all[v.id] ?? '');
  }

  return (
    <Modal open={!!video} onClose={onClose} label={v ? v.title : 'Video'} className="modal-sheet">
      {v && (
        <div
          tabIndex={-1}
          ref={el => {
            if (el) el.setAttribute('autofocus', '');
          }}
          className="relative flex w-full flex-col overflow-hidden border border-line-2 bg-panel outline-none shadow-[0_40px_120px_-20px_rgb(0_0_0/0.9)] max-sm:max-h-[92dvh] max-sm:rounded-t-[28px] sm:max-h-[88vh] sm:w-[min(920px,94vw)] sm:flex-row sm:rounded-[28px]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute right-3 top-3 z-20 grid size-10 place-items-center rounded-full bg-black/60 text-soft backdrop-blur transition hover:bg-white/15 hover:text-ink"
          >
            <Icon icon={I.close} size={20} />
          </button>

          {/* la altura del reproductor: cabecera de Instagram + video 4:5 + la fila de me gusta, sin hueco en blanco */}
          <div className={`relative flex-none sm:w-[360px] ${play ? 'max-sm:pt-[58px]' : 'bg-black'}`}>
            {play ? (
              <iframe
                src={`https://www.instagram.com/p/${v.id}/embed/`}
                title={`${v.title} (reproductor de Instagram)`}
                loading="lazy"
                allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
                allowFullScreen
                className="block h-[min(calc(125vw+56px),68dvh)] w-full bg-white sm:h-[min(88vh,664px)]"
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPlay(true);
                  medir('video_start', { video_title: v.title, video_provider: 'instagram', video_url: v.url });
                }}
                className="group relative block w-full max-sm:h-[46dvh] sm:aspect-[9/16]"
                aria-label={`Reproducir aquí: ${v.title}`}
              >
                <img src={thumb(v.id)} alt="" width={480} height={853} className="absolute inset-0 size-full object-cover max-sm:object-[50%_28%]" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" />
                <span className="absolute inset-x-0 bottom-5 flex justify-center">
                  <span className="btn btn-lime btn-sm shadow-[0_10px_40px_-6px_rgb(198_242_78/0.6)] transition-transform group-hover:scale-105">
                    <Icon icon={I.play} size={18} />
                    Ver aquí
                  </span>
                </span>
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(22px,env(safe-area-inset-bottom))] pt-5 sm:px-8 sm:pb-8 sm:pt-9">
            <p className="flex flex-wrap items-center gap-2 pr-12">
              <span className="tag tag-lime">{v.serie === 'Otro' ? FMT_LABEL[v.fmt] : v.serie}</span>
              <span className="kicker text-[11.5px]">
                {FMT_LABEL[v.fmt]} · {v.dateLabel}
              </span>
            </p>
            <h2 className="mt-3.5 font-display text-[26px] font-bold leading-[1.06] tracking-[-0.03em] sm:text-[32px]">{v.title}</h2>
            {v.summary && <p className="mt-3 text-[16.5px] leading-relaxed text-soft">{v.summary}</p>}

            <div className="mt-6 flex flex-col gap-2.5 xs:flex-row xs:flex-wrap">
              <a href={v.url} target="_blank" rel="noopener" className="btn btn-lime">
                <Icon icon={I.instagram} size={19} />
                Abrir en Instagram
              </a>
              {v.page && (
                <Link href={v.page} onClick={onClose} className="btn btn-ghost">
                  <Icon icon={I.book} size={19} />
                  Leer la explicación
                </Link>
              )}
            </div>

            {v.temas.length > 0 && (
              <div className="mt-7">
                <p className="kicker">Más sobre</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {v.temas.map(s => (
                    <Link key={s} href={`/peptidos/${s}/`} onClick={onClose} className="chip">
                      {TEMA_NAME.get(s) ?? s}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <details className="group mt-7 border-t border-line pt-4" onToggle={e => (e.currentTarget.open ? loadCaption() : undefined)}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-medium text-soft hover:text-ink [&::-webkit-details-marker]:hidden">
                Texto del post
                <span className="transition-transform group-open:rotate-180">
                  <Icon icon={I.chevronDown} size={18} />
                </span>
              </summary>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-mute">
                {caption === null ? 'Cargando…' : caption || 'Este post no tiene texto.'}
              </p>
            </details>

            <p className="mt-6 text-[12.5px] leading-snug text-mute">Contenido educativo. No es indicación médica.</p>
          </div>
        </div>
      )}
    </Modal>
  );
}
