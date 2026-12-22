import { Link } from 'react-router-dom';

/**
 * variant: primary (black) | secondary (outlined) | ghost
 * Pass `to` to render a router link styled as a button.
 */
export function Button({ variant = 'secondary', size = 'md', block = false, to, icon: Icon, className = '', children, ...rest }) {
  const classes = ['btn', `btn--${variant}`, `btn--${size}`, block && 'btn--block', className].filter(Boolean).join(' ');
  const content = (
    <>
      {Icon && <Icon size={size === 'sm' ? 15 : 16} strokeWidth={2} aria-hidden />}
      {children}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} {...rest}>
      {content}
    </button>
  );
}

export function IconButton({ label, icon: Icon, className = '', ...rest }) {
  return (
    <button type="button" className={`icon-btn ${className}`} aria-label={label} title={label} {...rest}>
      <Icon size={18} strokeWidth={1.8} aria-hidden />
    </button>
  );
}
