/**
 * El logo del canal: la molécula 3D que gira, con los mismos cuadros de los videos (scripts/build_logo.py).
 * Es una tira de 45 cuadros que avanza con CSS: no necesita JavaScript y se queda quieta con "reducir movimiento".
 */
export function LogoMark({ width = 54, className = '' }: { width?: number; className?: string }) {
  return (
    <span aria-hidden="true" className={`mol ${className}`} style={{ width, height: Math.round((width * 118) / 144) }}>
      <img src="/img/logo/mol-s.webp" alt="" width={6480} height={118} decoding="async" draggable={false} />
    </span>
  );
}

export default function Logo({ className = '', width = 54 }: { className?: string; width?: number }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <LogoMark width={width} />
      <span className="whitespace-nowrap font-display text-[19px] font-bold leading-none tracking-[-0.03em] text-ink">Desde El Lab</span>
    </span>
  );
}
