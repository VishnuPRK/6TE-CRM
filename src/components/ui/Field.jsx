import { cloneElement, isValidElement, useId } from 'react';
import { formatNumber, parseAmount } from '@/lib/format';

/** Label + control + hint/error. The control gets an id automatically. */
export function Field({ label, hint, error, aside, className = '', children }) {
  const generatedId = useId();
  const element = isValidElement(children) ? children : null;
  const controlId = element?.props.id ?? generatedId;
  const control = element && !element.props.id ? cloneElement(element, { id: controlId }) : children;

  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      {(label || aside) && (
        <div className="field__label-row">
          {label && (
            <label className="field__label" htmlFor={controlId}>
              {label}
            </label>
          )}
          {aside}
        </div>
      )}
      {control}
      {error ? <p className="field__error">{error}</p> : hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  );
}

export function Input({ className = '', ...rest }) {
  return <input className={`input ${className}`} {...rest} />;
}

export function Select({ className = '', children, ...rest }) {
  return (
    <select className={`input select ${className}`} {...rest}>
      {children}
    </select>
  );
}

/** Rupee amount typed with Indian grouping (48,00,000). Calls onChange with a number. */
export function MoneyInput({ value, onChange, className = '', ...rest }) {
  return (
    <Input
      inputMode="numeric"
      autoComplete="off"
      className={className}
      value={value ? formatNumber(value) : ''}
      onChange={(e) => onChange(parseAmount(e.target.value))}
      {...rest}
    />
  );
}

/** Plain number input that calls onChange with a number. */
export function NumberInput({ value, onChange, className = '', ...rest }) {
  return (
    <Input
      type="number"
      inputMode="decimal"
      className={className}
      value={value === 0 || value ? value : ''}
      onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
      {...rest}
    />
  );
}

export function Checkbox({ label, checked, onChange }) {
  return (
    <label className="checkbox">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

/** Inline "Label [control]" used in filter rows above tables. */
export function Filter({ label, children }) {
  return (
    <label className="filter">
      <span className="filter__label">{label}</span>
      {children}
    </label>
  );
}

export function FilterBar({ children }) {
  return <div className="filter-bar no-print">{children}</div>;
}
