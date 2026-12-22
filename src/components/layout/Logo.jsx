export function LogoMark({ size = 32 }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="8" fill="var(--yellow)" />
      <path d="M8 14.5 16 8l8 6.5V24H8z" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M13.5 24v-5h5v5" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span className="logo__text">Site CRM</span>
    </span>
  );
}
