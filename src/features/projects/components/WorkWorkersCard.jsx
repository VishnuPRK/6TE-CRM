import { HardHat } from 'lucide-react';
import { Button, Card, EmptyState, Person } from '@/components/ui';
import { formatNumber, inr, salaryShort } from '@/lib/format';
import { sum } from '@/store/selectors';

/** rows from workWorkers(): days worked and salary cost on this work. */
export function WorkWorkersCard({ rows, onAssign }) {
  return (
    <Card
      title="Workers on this work"
      action={
        <Button size="sm" onClick={onAssign}>
          Assign worker
        </Button>
      }
    >
      {rows.length ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Worker</th>
                <th>Type</th>
                <th className="num">Salary</th>
                <th className="num">Days worked</th>
                <th className="num">Salary cost</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ worker, days, hours, cost }) => (
                <tr key={worker.id}>
                  <td>
                    <Person name={worker.name} size="sm" />
                  </td>
                  <td>{worker.type}</td>
                  <td className="num">{salaryShort(worker)}</td>
                  <td className="num">{worker.salaryType === 'hour' ? `${formatNumber(hours, 1)} h` : formatNumber(days, 1)}</td>
                  <td className="num">{inr(cost)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3}>
                  {rows.length} {rows.length === 1 ? 'worker' : 'workers'}
                </td>
                <td className="num">{formatNumber(sum(rows.filter((r) => r.worker.salaryType !== 'hour'), 'days'), 1)}</td>
                <td className="num">{inr(sum(rows, 'cost'))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <EmptyState icon={HardHat} title="No one on this work yet" action={<Button onClick={onAssign}>Assign worker</Button>}>
          Assigned workers show up on the attendance screen for this work.
        </EmptyState>
      )}
    </Card>
  );
}
