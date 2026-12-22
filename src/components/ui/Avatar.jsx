const TONES = 6;

function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : parts[0][1] ?? '';
  return (first + last).toUpperCase();
}

/** Same name always gets the same colour. */
function toneOf(name = '') {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return hash % TONES;
}

/** Initials in a coloured circle. size: sm | md */
export function Avatar({ name, size = 'md' }) {
  return (
    <span className={`avatar avatar--${size} avatar--t${toneOf(name)}`} aria-hidden>
      {initials(name)}
    </span>
  );
}

/** Avatar, name and a muted second line, for table cells and lists. */
export function Person({ name, sub, size }) {
  return (
    <span className="person">
      <Avatar name={name} size={size} />
      <span className="person__text">
        <span className="person__name">{name}</span>
        {sub && <span className="person__sub">{sub}</span>}
      </span>
    </span>
  );
}
