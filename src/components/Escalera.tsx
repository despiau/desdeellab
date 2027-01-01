'use client';

import { useState } from 'react';
import { SEMANAS } from '@/lib/protocolos';

const num = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

/** Una pluma de una sola dosis, dibujada. */
function Pluma({ on = true }: { on?: boolean }) {
  return (
    <svg viewBox="0 0 12 34" aria-hidden="true" className={`h-[30px] w-[11px] flex-none ${on ? 'text-lime' : 'text-white/25'}`}>
      <rect x="2" y="1" width="8" height="9" rx="2.4" fill="currentColor" opacity=".45" />
      <rect x="1" y="10.6" width="10" height="17.4" rx="2.2" fill="currentColor" />
      <rect x="3.6" y="14" width="4.8" height="8" rx="1.4" fill="#051520" opacity=".55" />
      <path d="M3.4 28.6h5.2l-1 3.4H4.4z" fill="currentColor" opacity=".7" />
    </svg>
  );
}

/**
 * La escalera de la etiqueta: se elige hasta qué dosis va a subir la persona y se ve en qué semana llega,
 * por dónde pasa y cuántas plumas usa. Cada escalón dura 4 semanas como mínimo.
 */
export default function Escalera({ ladder, targets, best, unit, each = false }: { ladder: number[]; targets: number[]; best: number; unit: string; each?: boolean }) {
  const [t, setT] = useState(best);
  const max = ladder[t];
  const antes = t * SEMANAS;

  return (
    <div>
      <fieldset>
        <legend className="text-[16.5px] font-semibold text-ink">¿Hasta qué dosis te la van a subir?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {targets.map(i => (
            <button
              key={i}
              type="button"
              aria-pressed={i === t}
              onClick={() => setT(i)}
              className="min-h-11 rounded-full border border-line-2 px-4 text-[16px] font-semibold text-soft transition hover:text-ink aria-pressed:border-lime aria-pressed:bg-lime aria-pressed:text-lime-ink"
            >
              {num(ladder[i])} {unit}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[14.5px] leading-snug text-mute">Esa decisión es de quien te receta. Aquí ves el camino más corto que permite la etiqueta.</p>
      </fieldset>

      <dl aria-live="polite" className="mt-6 grid gap-2.5 sm:grid-cols-3">
        {[
          [`Semana ${antes + 1}`, 'lo más pronto que se llega'],
          [`${antes} plumas`, 'antes de llegar, una por semana'],
          ['4 plumas', 'cada 4 semanas, desde ahí'],
        ].map(([a, b]) => (
          <div key={b} className="flex flex-col-reverse justify-end rounded-2xl border border-line bg-surface px-5 py-4">
            <dt className="mt-1 text-[14.5px] leading-snug text-mute">{b}</dt>
            <dd className="font-display text-[28px] font-bold leading-none tracking-[-0.03em] text-lime">{a}</dd>
          </div>
        ))}
      </dl>

      <ol className="mt-4 space-y-2">
        {ladder.slice(0, t + 1).map((d, i) => {
          const last = i === t;
          return (
            <li key={d} className={`rounded-2xl border px-4 py-3.5 sm:px-5 ${last ? 'border-lime/45 bg-lime/[0.08]' : 'border-line bg-surface'}`}>
              <div className="flex items-center gap-4">
                <div className="min-w-0 flex-1">
                  <p className="kicker text-[12px]">{last ? `Desde la semana ${i * SEMANAS + 1}` : `Semanas ${i * SEMANAS + 1} a ${(i + 1) * SEMANAS}`}</p>
                  <p className="mt-1.5 font-display text-[25px] font-bold leading-none tracking-[-0.03em]">
                    {num(d)} {unit}
                    {each && <span className="ml-2 font-sans text-[14.5px] font-normal tracking-normal text-mute">de cada una</span>}
                  </p>
                </div>
                <div className="flex flex-none items-center gap-1.5">
                  {[0, 1, 2, 3].map(k => (
                    <Pluma key={k} />
                  ))}
                  <span className="sr-only">{last ? '4 plumas cada 4 semanas' : '4 plumas'}</span>
                </div>
              </div>
              <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                <div className="h-full rounded-full bg-lime transition-[width] duration-500" style={{ width: `${Math.max(5, (d / max) * 100)}%` }} />
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-[14.5px] leading-snug text-mute">Cuenta hecha con plumas de una sola dosis, una por semana. Si un escalón se alarga, suben las plumas de ese escalón.</p>
    </div>
  );
}
