import { Link, useNavigate } from 'react-router-dom';
import { Badge, ProgressBar } from '@/components/ui';
import { WORK_STATUS } from '@/constants';
import { inr } from '@/lib/format';
import { formatSpan } from '@/lib/dates';
import { sum } from '@/store/selectors';

/** rows: [{ work, stats }] */
export function WorksTable({ projectId, rows }) {
  const navigate = useNavigate();
  const href = (work) => `/projects/${projectId}/works/${work.id}`;

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Work</th>
            <th>Timeline</th>
            <th>Status</th>
            <th>Progress</th>
            <th className="num">Budget</th>
            <th className="num">Spent</th>
            <th className="num">Balance</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ work, stats }) => {
            const status = WORK_STATUS[work.status];
            return (
              <tr key={work.id} className="row-link" onClick={() => navigate(href(work))}>
                <td className="strong">
                  <Link to={href(work)} onClick={(e) => e.stopPropagation()}>
                    {work.name}
                  </Link>
                </td>
                <td className="nowrap">{formatSpan(work.startDate, work.endDate)}</td>
                <td>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </td>
                <td>
                  <span className="progress-cell">
                    <ProgressBar value={work.progress / 100} label={`${work.name} progress`} />
                    <span>{work.progress}%</span>
                  </span>
                </td>
                <td className="num">{inr(work.budget)}</td>
                <td className="num">{inr(stats.spent)}</td>
                <td className={`num ${stats.over ? 'text-danger strong' : ''}`}>
                  {stats.over ? `${inr(-stats.balance)} over` : inr(stats.balance)}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={4}>Total</td>
            <td className="num">{inr(sum(rows, (r) => r.work.budget))}</td>
            <td className="num">{inr(sum(rows, (r) => r.stats.spent))}</td>
            <td className="num">{inr(sum(rows, (r) => r.stats.balance))}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
