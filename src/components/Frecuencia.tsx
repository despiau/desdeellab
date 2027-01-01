import type { Protocolo } from '@/lib/protocolos';

/** Los siete días de la semana: cuántos llevan dosis. */
export default function Frecuencia({ kind }: { kind: Protocolo['kind'] }) {
  return (
    <span aria-hidden="true" className="flex gap-1.5">
      {[0, 1, 2, 3, 4, 5, 6].map(i => (
        <span key={i} className={`size-2.5 rounded-full ${kind === 'diaria' || (kind === 'semanal' && i === 0) ? 'bg-lime' : kind === 'demanda' ? 'border border-dashed border-lime/60' : 'bg-white/[0.14]'}`} />
      ))}
    </span>
  );
}
