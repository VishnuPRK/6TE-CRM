export function Card({ title, subtitle, action, className = '', children }) {
  const hasHeader = title || subtitle || action;
  return (
    <section className={`card ${className}`}>
      {hasHeader && (
        <header className="card__header">
          <div>
            {title && <h2 className="card__title">{title}</h2>}
            {subtitle && <p className="card__subtitle">{subtitle}</p>}
          </div>
          {action && <div className="card__action">{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
