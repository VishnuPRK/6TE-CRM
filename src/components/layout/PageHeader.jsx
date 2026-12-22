import { Fragment } from 'react';
import { Link } from 'react-router-dom';

/** crumbs: [{ label, to }] shown above the title. */
export function PageHeader({ title, subtitle, crumbs, actions }) {
  return (
    <header className="page-header">
      <div className="page-header__text">
        {crumbs?.length > 0 && (
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((crumb, i) => (
              <Fragment key={crumb.to}>
                {i > 0 && <span className="crumbs__sep">/</span>}
                <Link to={crumb.to}>{crumb.label}</Link>
              </Fragment>
            ))}
          </nav>
        )}
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions no-print">{actions}</div>}
    </header>
  );
}
