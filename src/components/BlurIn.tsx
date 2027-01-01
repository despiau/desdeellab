import type { CSSProperties } from 'react';

/**
 * Entrada palabra por palabra con desenfoque, como BlurText de React Bits, pero en CSS puro:
 * el título se pinta con el HTML, sin esperar a que cargue JavaScript (es lo más grande de la pantalla).
 */
export default function BlurIn({
  text,
  className = '',
  delay = 0,
  step = 70,
}: {
  text: string;
  className?: string;
  delay?: number;
  step?: number;
}) {
  const words = text.split(' ');
  return (
    <span className={`blur-in ${className}`}>
      {words.map((w, i) => (
        <span key={i}>
          <span className="blur-in-w" style={{ '--bi': `${delay + i * step}ms` } as CSSProperties}>
            {w}
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}
