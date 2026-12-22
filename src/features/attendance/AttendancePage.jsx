import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CircleCheck, CircleDot, CircleX, IndianRupee } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProjectSelect, WorkSelect } from '@/components/forms/Pickers';
import { Button, Card, EmptyState, Filter, FilterBar, Input, NumberInput, Person, Segmented, Stat, StatRow, useToast } from '@/components/ui';
import { ATTENDANCE_OPTIONS, DEFAULT_HOURS, HOURLY_ATTENDANCE_OPTIONS } from '@/constants';
import { inr, salaryShort } from '@/lib/format';
import { formatDate, todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { activeProjects, dayRate, defaultWorkId, earning, getProject, getWork, projectWorks, teamFor } from '@/store/selectors';
import { AttendanceCalendar } from './AttendanceCalendar';
import './attendance.css';

/** { [workerId]: { status, hours } } from what is already saved for the day. */
function savedDraft(attendance, date, team) {
  const draft = {};
  for (const worker of team) {
    const record = attendance.find((r) => r.date === date && r.workerId === worker.id);
    if (record) draft[worker.id] = { status: record.status, hours: record.hours };
  }
  return draft;
}

export default function AttendancePage() {
  const { state, actions } = useStore();
  const toast = useToast();
  const today = todayISO();

  const firstProject = activeProjects(state)[0]?.id ?? '';
  const [date, setDate] = useState(today);
  const [projectId, setProjectId] = useState(firstProject);
  const [workId, setWorkId] = useState(() => defaultWorkId(projectWorks(state, firstProject)));

  const work = getWork(state, workId);
  const team = useMemo(() => teamFor(state, workId, date), [state, workId, date]);
  const teamKey = team.map((w) => w.id).join();
  const saved = useMemo(() => savedDraft(state.attendance, date, team), [state.attendance, date, team]);
  const [draft, setDraft] = useState(saved);

  // Reload marks whenever the day, work or saved data changes.
  useEffect(() => {
    setDraft(savedDraft(state.attendance, date, team));
  }, [state.attendance, date, workId, teamKey]);

  const changeProject = (id) => {
    setProjectId(id);
    setWorkId(defaultWorkId(projectWorks(state, id)));
  };

  const mark = (workerId, patch) =>
    setDraft((d) => {
      const next = { ...d[workerId], ...patch };
      if (next.status === 'present' && next.hours == null) next.hours = DEFAULT_HOURS;
      return { ...d, [workerId]: next };
    });

  const markAllPresent = () =>
    setDraft(Object.fromEntries(team.map((w) => [w.id, { status: 'present', hours: draft[w.id]?.hours ?? DEFAULT_HOURS }])));

  const earnedFor = (worker) => earning(worker, { date, ...draft[worker.id] });
  const counts = { present: 0, half: 0, absent: 0 };
  team.forEach((w) => draft[w.id]?.status && (counts[draft[w.id].status] += 1));
  const total = team.reduce((t, w) => t + earnedFor(w), 0);
  const unmarked = team.filter((w) => !draft[w.id]?.status).length;
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  const save = () => {
    const records = team
      .filter((w) => draft[w.id]?.status)
      .map((w) => {
        const { status, hours } = draft[w.id];
        return w.salaryType === 'hour'
          ? { workerId: w.id, status, hours: status === 'present' ? Number(hours) || 0 : 0 }
          : { workerId: w.id, status };
      });
    if (!records.length) {
      toast('Mark at least one worker first.', 'danger');
      return;
    }
    actions.saveAttendance({ date, projectId, workId, workName: work.name, records, total });
    toast(`Attendance saved. ${inr(total)} booked to ${work.name} salary.`);
  };

  const project = getProject(state, projectId);

  return (
    <div className="page page--attendance">
      <PageHeader
        title="Attendance"
        subtitle={
          <>
            <span className="desktop-only">Mark everyone on a work in one screen. Salary is worked out from it.</span>
            <span className="mobile-only">
              {work?.name ?? 'Pick a work'}, {project?.name}
            </span>
          </>
        }
        actions={
          <>
            <Button onClick={markAllPresent} disabled={!team.length}>
              Mark all present
            </Button>
            <Button variant="primary" onClick={save} disabled={!team.length} className="desktop-only">
              Save attendance
            </Button>
          </>
        }
      />

      <FilterBar>
        <Filter label="Date">
          <Input type="date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </Filter>
        <Filter label="Project">
          <ProjectSelect activeOnly value={projectId} onChange={changeProject} />
        </Filter>
        <Filter label="Work">
          <WorkSelect projectId={projectId} value={workId} onChange={setWorkId} />
        </Filter>
      </FilterBar>

      <Card className="desktop-only">
        <StatRow>
          <Stat label="Present" value={counts.present} size="lg" icon={CircleCheck} iconTone="success" />
          <Stat label="Half day" value={counts.half} size="lg" icon={CircleDot} iconTone="warning" />
          <Stat label="Absent" value={counts.absent} size="lg" icon={CircleX} iconTone="danger" />
          <Stat label="Salary for the day" value={inr(total)} size="lg" icon={IndianRupee} iconTone="ink" />
        </StatRow>
      </Card>

      <div className="split split--attendance">
        <Card
          className="split__main"
          title={work ? `${work.name} team, ${team.length} ${team.length === 1 ? 'worker' : 'workers'}` : 'Team'}
          subtitle={
            dirty ? 'Unsaved changes' : unmarked && team.length ? `${unmarked} not marked for ${formatDate(date)}` : undefined
          }
        >
          {team.length ? (
            <div className="att-list">
              <div className="att-row att-row--head" aria-hidden>
                <span>Worker</span>
                <span>Day salary</span>
                <span>Attendance</span>
                <span className="num">Earned</span>
              </div>
              {team.map((worker) => {
                const entry = draft[worker.id] ?? {};
                const hourly = worker.salaryType === 'hour';
                return (
                  <div key={worker.id} className="att-row">
                    <span className="att-row__who">
                      <Person name={worker.name} sub={worker.type} />
                    </span>
                    <span className="att-row__rate">
                      {hourly ? salaryShort(worker) : inr(dayRate(worker, date))}
                      {worker.salaryType === 'month' && <span className="sub">{salaryShort(worker)}</span>}
                    </span>
                    <span className="att-row__control">
                      <Segmented
                        label={`${worker.name} attendance`}
                        options={hourly ? HOURLY_ATTENDANCE_OPTIONS : ATTENDANCE_OPTIONS}
                        value={entry.status}
                        onChange={(status) => mark(worker.id, { status })}
                      />
                      {hourly && entry.status === 'present' && (
                        <label className="hours-input">
                          <NumberInput
                            min="0"
                            max="24"
                            step="0.5"
                            value={entry.hours}
                            onChange={(hours) => mark(worker.id, { hours })}
                            aria-label={`${worker.name} hours`}
                          />
                          <span>hrs</span>
                        </label>
                      )}
                    </span>
                    <span className="att-row__earned">{inr(earnedFor(worker))}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState icon={CalendarCheck} title="No workers on this work" action={<Button to="/workers">Add workers</Button>}>
              Assign workers to {work?.name ?? 'a work'} to mark their attendance.
            </EmptyState>
          )}
        </Card>

        <aside className="split__side desktop-only">
          <AttendanceCalendar team={team} />
        </aside>
      </div>

      {team.length > 0 && (
        <div className="save-bar mobile-only">
          <span>
            Salary today <strong>{inr(total)}</strong>
          </span>
          <Button variant="primary" size="lg" onClick={save}>
            Save
          </Button>
        </div>
      )}
    </div>
  );
}
