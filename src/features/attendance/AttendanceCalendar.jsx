import { useEffect, useState } from 'react';
import { Card, Field, Select } from '@/components/ui';
import { formatNumber, inr } from '@/lib/format';
import { daysInMonth, monthBounds, monthKey, monthLabel, parseISO, recentMonths, todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { recordsFor, tallyAttendance } from '@/store/selectors';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Month view of one worker's attendance across all works. */
export function AttendanceCalendar({ team }) {
  const { state } = useStore();
  const today = todayISO();
  const [workerId, setWorkerId] = useState(team[0]?.id ?? '');
  const [month, setMonth] = useState(monthKey(today));

  useEffect(() => {
    if (!team.some((w) => w.id === workerId)) setWorkerId(team[0]?.id ?? '');
  }, [team, workerId]);

  const worker = team.find((w) => w.id === workerId);
  const { start, end } = monthBounds(month);
  const records = worker ? recordsFor(state, { workerId, from: start, to: end }) : [];
  const byDate = new Map(records.map((r) => [r.date, r]));
  const tally = tallyAttendance(worker, records);
  const hourly = worker?.salaryType === 'hour';

  const offset = (parseISO(start).getDay() + 6) % 7; // Monday first
  const cells = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth(month) }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ];

  return (
    <Card title="Attendance history">
      <div className="form-grid form-grid--keep">
        <Field label="Worker">
          <Select value={workerId} onChange={(e) => setWorkerId(e.target.value)} disabled={!team.length}>
            {team.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Month">
          <Select value={month} onChange={(e) => setMonth(e.target.value)}>
            {recentMonths(6).map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="calendar" role="grid" aria-label={`${worker?.name ?? 'Worker'}, ${monthLabel(month)}`}>
        {WEEKDAYS.map((d) => (
          <span key={d} className="calendar__weekday">
            {d}
          </span>
        ))}
        {cells.map((date, i) => {
          if (!date) return <span key={`blank-${i}`} />;
          const record = byDate.get(date);
          const status = date > today ? 'future' : record?.status ?? 'none';
          const title = record ? `${record.status}${record.hours ? `, ${record.hours} h` : ''}` : 'Not marked';
          return (
            <span key={date} className={`calendar__day is-${status}`} title={title}>
              {Number(date.slice(8))}
            </span>
          );
        })}
      </div>

      <div className="calendar__legend">
        <span><i className="is-present" />Present</span>
        <span><i className="is-half" />Half day</span>
        <span><i className="is-absent" />Absent</span>
      </div>

      <dl className="mini-stats">
        <div>
          <dt>{hourly ? 'Hours' : 'Present'}</dt>
          <dd>{hourly ? formatNumber(tally.hours, 1) : tally.present}</dd>
        </div>
        <div>
          <dt>Half day</dt>
          <dd>{tally.half}</dd>
        </div>
        <div>
          <dt>Absent</dt>
          <dd>{tally.absent}</dd>
        </div>
        <div>
          <dt>Earned</dt>
          <dd>{inr(tally.earned)}</dd>
        </div>
      </dl>
    </Card>
  );
}
