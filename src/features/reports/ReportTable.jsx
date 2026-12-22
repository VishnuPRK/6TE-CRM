import { formatNumber, inr, percent } from '@/lib/format';

const FORMATTERS = {
  money: inr,
  pct: (v) => percent(v),
  number: (v) => formatNumber(v, 1),
};

export function formatCell(column, value) {
  if (value == null || value === '') return '';
  return FORMATTERS[column.format]?.(value) ?? value;
}

/** Renders one report table: { columns, rows, total } */
export function ReportTable({ table }) {
  if (!table.rows.length) return <p className="muted">Nothing recorded in this range.</p>;

  const cellClass = (column, row) =>
    [column.align === 'right' && 'num', column.strong && 'strong', column.danger?.(row) && 'text-danger strong'].filter(Boolean).join(' ');

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {table.columns.map((c) => (
              <th key={c.key} className={c.align === 'right' ? 'num' : undefined}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.id}>
              {table.columns.map((c) => (
                <td key={c.key} className={cellClass(c, row)}>
                  {formatCell(c, row[c.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {table.total && (
          <tfoot>
            <tr>
              {table.columns.map((c) => (
                <td key={c.key} className={c.align === 'right' ? 'num' : undefined}>
                  {formatCell(c, table.total[c.key])}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
