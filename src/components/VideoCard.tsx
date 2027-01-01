'use client';

import Icon from './Icon';
import { useUI } from './UI';
import { play } from '@/lib/icons';
import { FMT_LABEL, thumb, type Video } from '@/lib/video';

/**
 * Tarjeta de un video. Es un enlace real a la biblioteca (funciona sin JavaScript y lo leen los buscadores);
 * con JavaScript abre el visor encima de la página.
 */
export default function VideoCard({
  video: v,
  meta,
  priority = false,
  onOpen,
  className = '',
}: {
  video: Video;
  meta?: string;
  priority?: boolean;
  onOpen?: (v: Video) => void;
  className?: string;
}) {
  const { openVideo } = useUI();
  return (
    <a
      href={`/videos/?v=${v.id}`}
      onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        if (onOpen) onOpen(v);
        else openVideo(v);
      }}
      className={`vcard group block ${className}`}
    >
      <span className="vthumb block">
        <img
          src={thumb(v.id)}
          alt=""
          width={480}
          height={853}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
        />
        <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-black/65 px-2.5 py-1.5 font-mono text-[10.5px] font-medium uppercase leading-none tracking-[0.08em] text-ink backdrop-blur">
          {FMT_LABEL[v.fmt]}
        </span>
        <span aria-hidden="true" className="absolute inset-0 z-10 grid place-items-center bg-black/0 opacity-0 transition duration-300 group-hover:bg-black/30 group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="grid size-14 place-items-center rounded-full bg-lime text-lime-ink shadow-[0_10px_40px_-6px_rgb(198_242_78/0.7)]">
            <Icon icon={play} size={24} />
          </span>
        </span>
      </span>
      <span className="mt-3 block px-0.5">
        <span className="line-clamp-2 text-[15.5px] font-semibold leading-[1.25] tracking-[-0.01em] text-ink transition-colors group-hover:text-lime">
          {v.title}
        </span>
        <span className="kicker mt-1.5 block text-[11px]">{meta ?? v.dateLabel}</span>
      </span>
    </a>
  );
}
