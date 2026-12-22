/**
 * Single choice from a few options, e.g. Present / Half day / Absent.
 * Each option can set the selected colour with `tone`: ink | yellow | danger
 */
export function Segmented({ options, value, onChange, label, size = 'md', block = false }) {
  return (
    <div className={`segmented segmented--${size} ${block ? 'segmented--block' : ''}`} role="radiogroup" aria-label={label}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`segmented__option ${selected ? `is-selected tone-${option.tone ?? 'ink'}` : ''}`}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Pill or tile choices. With `multiple`, value is an array.
 * variant: pill (rounded chips) | tile (grid of boxes)
 */
export function ChoiceChips({ options, value, onChange, multiple = false, variant = 'pill', tone = 'yellow', label }) {
  const isSelected = (v) => (multiple ? value.includes(v) : value === v);
  const toggle = (v) => {
    if (!multiple) return onChange(v);
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  };

  return (
    <div className={`chips chips--${variant}`} role="group" aria-label={label}>
      {options.map((option) => {
        const v = typeof option === 'string' ? option : option.value;
        const text = typeof option === 'string' ? option : option.label;
        return (
          <button
            key={v}
            type="button"
            aria-pressed={isSelected(v)}
            className={`chip chip--${tone} ${isSelected(v) ? 'is-selected' : ''}`}
            onClick={() => toggle(v)}
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}
