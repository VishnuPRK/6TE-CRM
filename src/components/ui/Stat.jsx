/** Label above a big number. size: sm | md | lg | xl. icon: optional lucide icon shown beside it. */
export function Stat({ label, value, size = 'md', tone, icon: Icon, iconTone = 'neutral', children }) {
  const body = (
    <>
      <div className="stat__label">{label}</div>
      <div className={`stat__value stat__value--${size} ${tone ? `text-${tone}` : ''}`}>{value}</div>
      {children}
    </>
  );

  if (!Icon) return <div className="stat">{body}</div>;

  return (
    <div className="stat stat--icon">
      <span className={`stat__icon stat__icon--${iconTone}`} aria-hidden>
        <Icon size={18} strokeWidth={2} />
      </span>
      <div>{body}</div>
    </div>
  );
}

export function StatRow({ children, className = '' }) {
  return <div className={`stat-row ${className}`}>{children}</div>;
}
