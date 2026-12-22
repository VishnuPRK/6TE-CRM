import { Trash2 } from 'lucide-react';
import { IconButton } from '@/components/ui';
import { inr } from '@/lib/format';
import { formatDay } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { sum } from '@/store/selectors';

export function ExpenseTable({ rows, showTotal = false, showDate = false, onDelete }) {
  const { state } = useStore();
  const projectName = (id) => state.projects.find((p) => p.id === id)?.name ?? '—';
  const workName = (id) => state.works.find((w) => w.id === id)?.name ?? 'General';

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {showDate && <th>Date</th>}
            <th>Details</th>
            <th>Project</th>
            <th>Work</th>
            <th>Category</th>
            <th className="num">Amount</th>
            {onDelete && <th aria-label="Actions" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id}>
              {showDate && <td className="nowrap muted">{formatDay(e.date)}</td>}
              <td className="strong">{e.note}</td>
              <td>{projectName(e.projectId)}</td>
              <td>{workName(e.workId)}</td>
              <td>{e.category}</td>
              <td className={`num strong ${e.amount < 0 ? 'text-danger' : ''}`}>{inr(e.amount)}</td>
              {onDelete && (
                <td className="cell-action">
                  <IconButton label="Delete spend" icon={Trash2} className="icon-btn--subtle" onClick={() => onDelete(e)} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
        {showTotal && (
          <tfoot>
            <tr>
              <td colSpan={showDate ? 5 : 4}>Total</td>
              <td className="num">{inr(sum(rows, 'amount'))}</td>
              {onDelete && <td />}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
