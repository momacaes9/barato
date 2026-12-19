export function TagMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M4 6a2 2 0 0 1 2-2h10.2a2 2 0 0 1 1.4.6l10 10a2 2 0 0 1 0 2.8l-10.2 10.2a2 2 0 0 1-2.8 0l-10-10A2 2 0 0 1 4 16.2z" fill="var(--brand)" />
      <circle cx="10.5" cy="10.5" r="2.6" fill="#fff" />
      <path d="M13 21.5l7-7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <TagMark />
      <span>baratô</span>
    </span>
  );
}
