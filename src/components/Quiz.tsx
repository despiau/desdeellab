'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import * as I from '@/lib/icons';
import type { Pregunta } from '@/lib/lecciones';
import { medir } from '@/lib/medir';

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/**
 * Las preguntas de la lección, una a la vez en una tarjeta pequeña.
 * Las opciones se barajan cada vez que se abre la página: la correcta se guarda por su id, nunca por su posición.
 */
export default function Quiz({ preguntas, next }: { preguntas: Pregunta[]; next?: { href: string; label: string } }) {
  const [orden, setOrden] = useState<Pregunta['o'][] | null>(null);
  const [i, setI] = useState(0);
  const [resp, setResp] = useState<Record<number, string>>({});
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const n = preguntas.length;

  useEffect(() => setOrden(preguntas.map(q => shuffle(q.o))), [preguntas]);
  // Al pasar de pregunta, el foco va a la nueva (para teclado y lector de pantalla) sin mover la página.
  useEffect(() => {
    if (moved.current) box.current?.focus({ preventScroll: true });
  }, [i]);

  const go = (k: number) => {
    moved.current = true;
    setI(k);
  };
  const answer = (id: string) => {
    if (resp[i]) return;
    setResp(r => ({ ...r, [i]: id }));
    try {
      localStorage.setItem('del_q_' + preguntas[i].k, id === preguntas[i].c ? '1' : '0');
    } catch {}
  };
  const again = () => {
    setOrden(preguntas.map(q => shuffle(q.o)));
    setResp({});
    go(0);
  };

  const q = preguntas[i];
  const a = q ? resp[i] : undefined;
  const aciertos = preguntas.filter((p, k) => resp[k] === p.c).length;

  useEffect(() => {
    if (i === n && Object.keys(resp).length === n) medir('preguntas_completas', { aciertos });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  return (
    <div className="max-w-[620px] rounded-[20px] border border-line bg-surface p-4 sm:p-5" data-quiz>
      <div className="flex items-center justify-between gap-4">
        <p className="kicker kicker-lime !text-[11.5px]">{i < n ? `Pregunta ${i + 1} de ${n}` : 'Resultado'}</p>
        <span className="flex gap-1.5" aria-hidden="true">
          {preguntas.map((p, k) => (
            <span key={p.k} className={`h-1.5 w-5 rounded-full ${resp[k] ? (resp[k] === p.c ? 'bg-lime' : 'bg-[#ff8a96]') : k === i ? 'bg-white/60' : 'bg-white/15'}`} />
          ))}
        </span>
      </div>

      <div ref={box} tabIndex={-1} className="outline-none">
        {q ? (
          <>
            <p id="quiz-q" className="mt-2.5 text-[16px] font-semibold leading-snug text-ink">
              {q.q}
            </p>
            <div role="group" aria-labelledby="quiz-q" className="mt-3 grid min-h-[190px] content-start gap-1.5">
              {(orden?.[i] ?? []).map(o => {
                const right = a && o.i === q.c;
                const wrong = a === o.i && a !== q.c;
                return (
                  <button
                    key={o.i}
                    type="button"
                    onClick={() => answer(o.i)}
                    disabled={!!a}
                    data-op={o.i}
                    className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[14.5px] leading-[1.32] transition-colors ${
                      right ? 'border-lime/70 bg-lime/[0.13] text-ink' : wrong ? 'border-[#ff8a96]/70 bg-[#ff8a96]/[0.12] text-ink' : a ? 'border-line text-mute' : 'border-line-2 text-ink hover:border-lime/60 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span aria-hidden="true" className={`grid size-[18px] flex-none place-items-center rounded-full border ${right ? 'border-lime bg-lime text-lime-ink' : wrong ? 'border-[#ff8a96] text-[#ff8a96]' : 'border-line-2 text-transparent'}`}>
                      <Icon icon={wrong ? I.close : I.check} size={12} stroke={2.4} />
                    </span>
                    {o.t}
                  </button>
                );
              })}
            </div>
            <div role="status">
              {a && (
                <p className="mt-3 border-l-2 border-lime pl-3 text-[14.5px] leading-[1.45] text-soft">
                  <b className="font-semibold text-ink">{a === q.c ? 'Correcto.' : 'No es esa.'}</b> {q.por}
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="mt-2.5" role="status">
            <p className="font-display text-[22px] font-bold leading-tight tracking-[-0.02em]">
              Acertaste {aciertos} de {n}.
            </p>
            <p className="mt-1.5 text-[14.5px] leading-snug text-soft">{aciertos === n ? 'Esta lección ya la tienes.' : 'Repasa los datos de la lección y vuelve a intentarlo: las respuestas salen en otro orden.'}</p>
          </div>
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        {i > 0 && i < n ? (
          <button type="button" onClick={() => go(i - 1)} className="btn btn-ghost btn-sm">
            <Icon icon={I.arrowLeft} size={16} />
            Anterior
          </button>
        ) : i === n ? (
          <button type="button" onClick={again} className="btn btn-ghost btn-sm">
            Repetir
          </button>
        ) : (
          <span />
        )}
        {i < n ? (
          <button type="button" onClick={() => go(i + 1)} className={`btn btn-sm ${a ? 'btn-lime' : 'btn-ghost'}`}>
            {i === n - 1 ? 'Ver resultado' : a ? 'Siguiente' : 'Saltar'}
            <Icon icon={I.arrowRight} size={16} />
          </button>
        ) : (
          next && (
            <Link href={next.href} className="btn btn-lime btn-sm">
              {next.label}
              <Icon icon={I.arrowRight} size={16} />
            </Link>
          )
        )}
      </div>
    </div>
  );
}
