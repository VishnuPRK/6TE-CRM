import { Select } from '@/components/ui';
import { useStore } from '@/store/AppProvider';
import { projectWorks } from '@/store/selectors';

/** Project dropdown. `allLabel` adds an "all" option with value "all". */
export function ProjectSelect({ value, onChange, allLabel, activeOnly = false, ...rest }) {
  const { state } = useStore();
  const projects = activeOnly ? state.projects.filter((p) => p.status !== 'completed' || p.id === value) : state.projects;
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
      {allLabel && <option value="all">{allLabel}</option>}
      {projects.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </Select>
  );
}

/** Works of one project. `allLabel` / `noneLabel` add a first option with value "". */
export function WorkSelect({ projectId, value, onChange, allLabel, noneLabel, ...rest }) {
  const { state } = useStore();
  const works = projectWorks(state, projectId);
  const firstLabel = allLabel ?? noneLabel;
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
      {firstLabel && <option value="">{firstLabel}</option>}
      {works.map((w) => (
        <option key={w.id} value={w.id}>
          {w.name}
        </option>
      ))}
    </Select>
  );
}

/** Works grouped by project; for choosing where a worker or material goes. */
export function WorkPicker({ value, onChange, projectId, noneLabel = 'Not assigned', excludeCompleted = true, ...rest }) {
  const { state } = useStore();
  const projects = state.projects.filter(
    (p) => (projectId ? p.id === projectId : p.status !== 'completed') || state.works.some((w) => w.id === value && w.projectId === p.id),
  );
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
      {noneLabel && <option value="">{noneLabel}</option>}
      {projects.map((p) => (
        <optgroup key={p.id} label={p.name}>
          {projectWorks(state, p.id)
            .filter((w) => !excludeCompleted || w.status !== 'completed' || w.id === value)
            .map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
        </optgroup>
      ))}
    </Select>
  );
}
