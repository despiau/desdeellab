'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export type Tab = { id: string; label: string; node: ReactNode };

/** Lo que acompaña al video, en pestañas: así la lección cabe en la pantalla y cada cosa queda a un toque. */
export default function LessonTabs({ tabs }: { tabs: Tab[] }) {
  const [on, setOn] = useState(tabs[0].id);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Un enlace con #preguntas (o #apuntes, #texto) abre esa pestaña.
  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      if (tabs.some(t => t.id === h)) setOn(h);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [tabs]);

  const onKey = (e: KeyboardEvent) => {
    const k = tabs.findIndex(t => t.id === on);
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : d ? (k + d + tabs.length) % tabs.length : -1;
    if (to < 0) return;
    e.preventDefault();
    setOn(tabs[to].id);
    refs.current[tabs[to].id]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Lo que acompaña al video" onKeyDown={onKey} className="flex gap-1 rounded-full border border-line bg-panel p-1 sm:inline-flex">
        {tabs.map(t => (
          <button
            key={t.id}
            ref={el => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={on === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={on === t.id ? 0 : -1}
            onClick={() => setOn(t.id)}
            className="h-10 flex-1 rounded-full px-2 text-[14.5px] font-semibold text-soft transition-colors hover:text-ink aria-selected:bg-lime aria-selected:text-lime-ink sm:flex-none sm:px-5"
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map(t => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={on !== t.id} className="pt-5">
          {t.node}
        </div>
      ))}
    </div>
  );
}
