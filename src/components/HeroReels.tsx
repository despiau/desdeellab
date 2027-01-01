'use client';

import type { CSSProperties } from 'react';
import Icon from './Icon';
import { useUI } from './UI';
import { play } from '@/lib/icons';
import { thumb, type Video } from '@/lib/video';

const POS: { cls: string; style: CSSProperties }[] = [
  { cls: 'left-0 top-[15%] w-[38%] z-10', style: { '--r': '-6deg', '--d': '8s', '--dl': '-2s' } as CSSProperties },
  { cls: 'left-1/2 top-[2%] w-[44%] -translate-x-1/2 z-20', style: { '--r': '0deg', '--d': '7s', '--dl': '0s' } as CSSProperties },
  { cls: 'right-0 top-[19%] w-[38%] z-10', style: { '--r': '6deg', '--d': '9s', '--dl': '-4s' } as CSSProperties },
];

/** Tres portadas reales de los videos, en abanico. Cada una abre su video. */
export default function HeroReels({ videos }: { videos: Video[] }) {
  const { openVideo } = useUI();
  return (
    <div className="relative mx-auto aspect-[100/88] w-full max-w-[600px]">
      <div aria-hidden="true" className="glow-lime absolute left-1/2 top-1/2 h-[78%] w-[92%] -translate-x-1/2 -translate-y-1/2" />
      {videos.slice(0, 3).map((v, i) => (
        <div key={v.id} className={`absolute ${POS[i].cls}`}>
          <a
            href={`/videos/?v=${v.id}`}
            onClick={e => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              e.preventDefault();
              openVideo(v);
            }}
            aria-label={`Ver el video: ${v.title}`}
            className="float group block"
            style={POS[i].style}
          >
            <span className="vthumb block !rounded-[22px] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.95)] transition-transform duration-500 group-hover:scale-[1.03]">
              <img src={thumb(v.id)} alt="" width={480} height={853} loading={i === 1 ? 'eager' : 'lazy'} fetchPriority={i === 1 ? 'high' : 'auto'} decoding="async" />
              <span aria-hidden="true" className="absolute inset-0 z-10 grid place-items-center opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="grid size-14 place-items-center rounded-full bg-lime text-lime-ink shadow-[0_10px_40px_-6px_rgb(198_242_78/0.7)]">
                  <Icon icon={play} size={24} />
                </span>
              </span>
            </span>
          </a>
        </div>
      ))}
    </div>
  );
}
