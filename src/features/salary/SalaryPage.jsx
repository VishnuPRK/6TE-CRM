import { useMemo, useState } from 'react';
import { IndianRupee } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProjectSelect } from '@/components/forms/Pickers';
import { Badge, Button, Card, EmptyState, Filter, FilterBar, Person, RulerBar, Select, Stat, StatRow } from '@/components/ui';
import { formatNumber, inr, percent, salaryLabel } from '@/lib/format';
import { formatRange, monthBounds, monthKey, monthLabel, recentMonths, todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { activeProjects, salarySheet } from '@/store/selectors';
import { PaymentModal } from './PaymentModal';

export default function SalaryPage() {
  const { state } = useStore();
  const today = todayISO();
  const [projectId, setProjectId] = useState(activeProjects(state)[0]?.id ?? 'all');
  const [month, setMonth] = useState(monthKey(today));
  const [payment, setPayment] = useState(null);

  const sheet = useMemo(
    () => salarySheet(state, { projectId: projectId === 'all' ? null : projectId, month }),
    [state, projectId, month],
  );

  const { start, end } = monthBounds(month);
  const periodEnd = end > today ? today : end;

  return (
    <div className="page">
      <PageHeader
        title="Salary"
        subtitle={`${formatRange(start, periodEnd)}, from attendance`}
        actions={
          <>
            <Button onClick={() => setPayment({ type: 'advance' })} disabled={!sheet.rows.length}>
              Give advance
            </Button>
            <Button variant="primary" onClick={() => setPayment({ type: 'payment' })} disabled={!sheet.rows.length}>
              Record payment
            </Button>
          </>
        }
      />

      <FilterBar>
        <Filter label="Project">
          <ProjectSelect allLabel="All projects" value={projectId} onChange={setProjectId} />
        </Filter>
        <Filter label="Month">
          <Select value={month} onChange={(e) => setMonth(e.target.value)}>
            {recentMonths(6).map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </Select>
        </Filter>
      </FilterBar>

      <Card>
        <StatRow>
          <Stat label="Salary earned" value={inr(sheet.earned)} size="lg" />
          <Stat label="Paid" value={inr(sheet.paid)} size="lg" />
          <Stat label="Still due" value={inr(sheet.due)} size="lg" />
          <Stat label="Workers with dues" value={`${sheet.withDues} of ${sheet.rows.length}`} size="lg" />
        </StatRow>
        <div className="ruler-block">
          <RulerBar value={sheet.paidRatio} label="Salary paid" />
          <div className="ruler-caption">
            <span>{percent(sheet.paidRatio, 1)} of earned salary is paid</span>
          </div>
        </div>
      </Card>

      <Card title="Earned, paid and due">
        {sheet.rows.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Worker</th>
                  <th className="num">Present</th>
                  <th className="num">Half</th>
                  <th className="num">Absent</th>
                  <th className="num">Earned</th>
                  <th className="num">Paid</th>
                  <th className="num">Due</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {sheet.rows.map((r) => {
                  const hourly = r.worker.salaryType === 'hour';
                  return (
                    <tr key={r.worker.id}>
                      <td>
                        <Person name={r.worker.name} sub={salaryLabel(r.worker)} />
                      </td>
                      <td className="num">{hourly ? `${formatNumber(r.hours, 1)} hours` : r.present}</td>
                      <td className="num">{hourly ? '–' : r.half}</td>
                      <td className="num">{hourly ? '–' : r.absent}</td>
                      <td className="num">{inr(r.earned)}</td>
                      <td className="num">{inr(r.paid)}</td>
                      <td className="num strong">
                        {r.due > 0 ? inr(r.due) : r.due < 0 ? <Badge tone="warning">{inr(-r.due)} ahead</Badge> : <Badge tone="success">Paid</Badge>}
                      </td>
                      <td className="cell-action">
                        {r.due > 0 && (
                          <Button size="sm" onClick={() => setPayment({ type: 'payment', workerId: r.worker.id })}>
                            Pay
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4}>
                    {sheet.rows.length} {sheet.rows.length === 1 ? 'worker' : 'workers'}
                  </td>
                  <td className="num">{inr(sheet.earned)}</td>
                  <td className="num">{inr(sheet.paid)}</td>
                  <td className="num">{inr(sheet.due)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <EmptyState icon={IndianRupee} title="No salary for this month">
            Salary appears here once attendance is marked.
          </EmptyState>
        )}
      </Card>

      <PaymentModal open={!!payment} onClose={() => setPayment(null)} rows={sheet.rows} initial={payment} />
    </div>
  );
}
