/** Candado sólido: se reconoce también en pequeño. Es el mismo que sale sobre el video cerrado. */
export default function Lock({ size = 13 }: { size?: number }) {
  return (
    <svg viewBox="0 0 12 14" width={Math.round((size * 12) / 14)} height={size} aria-hidden="true" focusable="false" fill="currentColor" style={{ flex: 'none' }}>
      <path fillRule="evenodd" d="M3 6V4a3 3 0 0 1 6 0v2h1v8H2V6zm1.5 0h3V4a1.5 1.5 0 0 0-3 0z" />
    </svg>
  );
}
