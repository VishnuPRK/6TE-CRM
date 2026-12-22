// Building under construction with a tower crane, drawn to match the login artwork.

const FLOORS = [160, 230, 300, 370];
const COLUMNS = [33, 91, 149, 207, 265, 323];
const LIT = { 0: [1, 2], 1: [4], 2: [0, 3], 3: [5] };

export function CraneIllustration() {
  const zigzag = [];
  for (let y = 52; y < 470; y += 34) {
    zigzag.push(`${y === 52 ? 'M' : 'L'}440 ${y} L460 ${y + 17}`);
  }

  return (
    <svg className="crane" viewBox="0 0 520 480" role="img" aria-label="Building under construction with a crane">
      <g fill="none" stroke="#6f7277" strokeWidth="2">
        <rect x="17" y="90" width="235" height="70" />
        <rect x="17" y="160" width="360" height="280" />
        <rect x="17" y="440" width="360" height="30" />
        {FLOORS.slice(1).map((y) => (
          <line key={y} x1="17" y1={y} x2="377" y2={y} />
        ))}
      </g>

      <g strokeWidth="1.6">
        {[33, 91, 149, 207].map((x) => (
          <rect key={x} x={x} y="103" width="40" height="44" rx="3" fill="none" stroke="#55585d" />
        ))}
        {FLOORS.map((y, floor) =>
          COLUMNS.map((x, col) => {
            const lit = LIT[floor].includes(col);
            return (
              <rect
                key={`${floor}-${col}`}
                x={x}
                y={y + 13}
                width="40"
                height="44"
                rx="3"
                fill={lit ? '#FFD21F' : 'none'}
                stroke={lit ? '#FFD21F' : '#55585d'}
              />
            );
          }),
        )}
      </g>

      <line x1="0" y1="470" x2="510" y2="470" stroke="#8b8e93" strokeWidth="2" />

      <g fill="none" stroke="#FFD21F" strokeWidth="2.4" strokeLinejoin="round">
        <line x1="440" y1="40" x2="440" y2="470" />
        <line x1="460" y1="40" x2="460" y2="470" />
        <path d={zigzag.join(' ')} />
        <path d="M150 54 L170 38 L492 38 L510 54 Z" />
        <path d="M440 38 L450 2 L460 38" />
        <line x1="450" y1="2" x2="170" y2="38" />
        <line x1="450" y1="2" x2="505" y2="38" />
        <line x1="318" y1="54" x2="318" y2="128" />
      </g>
      <rect x="300" y="128" width="36" height="12" rx="1.5" fill="#FFD21F" />
    </svg>
  );
}
