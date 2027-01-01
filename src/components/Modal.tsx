'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Ventana modal sobre <dialog> nativo: el navegador atrapa el foco, cierra con Escape
 * y deja inerte el resto de la página. Se cierra también al tocar fuera.
 */
export default function Modal({
  open,
  onClose,
  label,
  className = '',
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`modal ${className}`}
      onClose={() => {
        if (open) onClose();
      }}
      onClick={e => {
        if (e.target === ref.current) onClose();
      }}
    >
      {open ? children : null}
    </dialog>
  );
}
