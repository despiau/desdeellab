/** Marca: un vial con el polvo a un tercio, como en los videos. */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true" focusable="false" style={{ flex: 'none' }}>
      <rect width="30" height="30" rx="9" fill="#c6f24e" />
      <rect x="10.5" y="5" width="9" height="3.6" rx="1.2" fill="#0b1000" />
      <rect x="12" y="8.2" width="6" height="2.4" fill="#0b1000" />
      <rect x="8.6" y="10.2" width="12.8" height="15" rx="3.4" fill="#0b1000" />
      <path d="M10.6 19.4h8.8v2.6a1.6 1.6 0 0 1-1.6 1.6h-5.6a1.6 1.6 0 0 1-1.6-1.6z" fill="#c6f24e" />
    </svg>
  );
}

export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="font-display text-[19px] font-bold leading-none tracking-[-0.03em] text-ink">
        Desde El Lab
      </span>
    </span>
  );
}
