'use client';

import { useEffect, useState } from 'react';
import { guardarPermiso, permiso } from '@/lib/medir';

/** Interruptor de la página de privacidad: dejar de contar las visitas de este navegador. */
export default function NoContar() {
  const [v, setV] = useState<'si' | 'no' | null>(null);
  useEffect(() => setV(permiso()), []);
  const fuera = v === 'no';
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[20px] border border-line bg-surface p-5">
      <p role="status" className="min-w-[200px] flex-1 text-[16px] font-medium text-ink">
        {fuera ? 'Tus visitas no se cuentan en este navegador.' : 'Puedes pedir que tus visitas no se cuenten.'}
      </p>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => {
          const n = fuera ? 'si' : 'no';
          guardarPermiso(n);
          setV(n);
        }}
      >
        {fuera ? 'Volver a contarlas' : 'No contar mis visitas'}
      </button>
    </div>
  );
}
