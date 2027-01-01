import type { IconData } from '@/lib/icons';

/** Icono de trazo (24 x 24). Decorativo por defecto: el texto de al lado es el que nombra la acción. */
export default function Icon({
  icon,
  size = 20,
  className,
  stroke,
}: {
  icon: IconData;
  size?: number;
  className?: string;
  stroke?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" className={className} style={{ flex: 'none' }}>
      {icon.map(([tag, attrs], i) => {
        const T = tag as 'path';
        const a = stroke && attrs.strokeWidth ? { ...attrs, strokeWidth: String(stroke) } : attrs;
        return <T key={i} {...a} />;
      })}
    </svg>
  );
}
