'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import type { Video } from '@/lib/video';
import WaitlistPopup from './WaitlistPopup';

const SearchPalette = dynamic(() => import('./SearchPalette'), { ssr: false });
const VideoModal = dynamic(() => import('./VideoModal'), { ssr: false });

type Ctx = {
  openSearch: () => void;
  openWaitlist: (origen?: string) => void;
  openVideo: (video: Video, onClose?: () => void) => void;
  closeVideo: (silent?: boolean) => void;
};

const UICtx = createContext<Ctx | null>(null);

export function useUI() {
  const c = useContext(UICtx);
  if (!c) throw new Error('useUI fuera de UIProvider');
  return c;
}

/** Buscador, aviso del curso y visor de video: una sola copia para todo el sitio. */
export default function UIProvider({ children }: { children: ReactNode }) {
  const [search, setSearch] = useState(false);
  const [searchUsed, setSearchUsed] = useState(false);
  const [wait, setWait] = useState<{ open: boolean; origen: string }>({ open: false, origen: 'popup' });
  const [video, setVideo] = useState<Video | null>(null);
  const [videoUsed, setVideoUsed] = useState(false);
  const onVideoClose = useRef<(() => void) | undefined>(undefined);

  const openSearch = useCallback(() => {
    setSearchUsed(true);
    setSearch(true);
  }, []);
  const openWaitlist = useCallback((origen = 'boton') => setWait({ open: true, origen }), []);
  const openVideo = useCallback((v: Video, onClose?: () => void) => {
    onVideoClose.current = onClose;
    setVideoUsed(true);
    setVideo(v);
  }, []);
  /** `silent`: cierra sin avisar a quien lo abrió (cuando el cierre ya viene de la URL). */
  const closeVideo = useCallback((silent = false) => {
    const cb = onVideoClose.current;
    onVideoClose.current = undefined;
    setVideo(null);
    if (!silent) cb?.();
  }, []);

  const value = useMemo(() => ({ openSearch, openWaitlist, openVideo, closeVideo }), [openSearch, openWaitlist, openVideo, closeVideo]);

  return (
    <UICtx.Provider value={value}>
      {children}
      {searchUsed && <SearchPalette open={search} onClose={() => setSearch(false)} />}
      {videoUsed && <VideoModal video={video} onClose={() => closeVideo()} />}
      <WaitlistPopup
        open={wait.open}
        origen={wait.origen}
        onOpen={origen => setWait({ open: true, origen })}
        onClose={() => setWait(w => ({ ...w, open: false }))}
        busy={search || !!video}
      />
    </UICtx.Provider>
  );
}
