import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProjectSelect } from '@/components/forms/Pickers';
import { Button, Card, ChoiceChips, Filter, FilterBar, Input } from '@/components/ui';
import { downloadFile, tablesToCsv } from '@/lib/csv';
import { formatRange, todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { ProjectSpendChart } from './ProjectSpendChart';
import { REPORTS } from './reportDefinitions';
import { formatCell, ReportTable } from './ReportTable';
import './reports.css';

export default function ReportsPage() {
  const { state } = useStore();
  const today = todayISO();
  const earliest = state.projects.reduce((min, p) => (p.startDate < min ? p.startDate : min), today);
  const [tab, setTab] = useState('projects');
  const [filters, setFilters] = useState({ from: `${earliest.slice(0, 7)}-01`, to: today, projectId: 'all' });
  const set = (patch) => setFilters((f) => ({ ...f, ...patch }));

  const definition = REPORTS.find((r) => r.key === tab);
  const report = useMemo(() => definition.build(state, filters), [definition, state, filters]);
  const period = formatRange(filters.from, filters.to);

  const exportExcel = () => {
    // Export the same formatted values shown on screen.
    const tables = report.tables.map((t) => {
      const fmt = (row) => Object.fromEntries(t.columns.map((c) => [c.key, formatCell(c, row[c.key])]));
      return { ...t, rows: t.rows.map(fmt), total: t.total && fmt(t.total) };
    });
    downloadFile(`site-crm-${tab}-${filters.from}-to-${filters.to}.csv`, tablesToCsv(tables));
  };

  return (
    <div className="page">
      <PageHeader
        title="Reports"
        subtitle={`${definition.label} report, ${period}`}
        actions={
          <>
            <Button onClick={exportExcel}>Export Excel</Button>
            <Button variant="primary" onClick={() => window.print()}>
              Export PDF
            </Button>
          </>
        }
      />

      <div className="no-print">
        <ChoiceChips variant="pill" tone="ink" label="Report" options={REPORTS.map((r) => ({ value: r.key, label: r.label }))} value={tab} onChange={setTab} />
      </div>

      <FilterBar>
        <Filter label="From">
          <Input type="date" value={filters.from} max={filters.to} onChange={(e) => e.target.value && set({ from: e.target.value })} />
        </Filter>
        <Filter label="To">
          <Input type="date" value={filters.to} min={filters.from} onChange={(e) => e.target.value && set({ to: e.target.value })} />
        </Filter>
        <Filter label="Project">
          <ProjectSelect allLabel="All projects" value={filters.projectId} onChange={(projectId) => set({ projectId })} />
        </Filter>
      </FilterBar>

      {report.chart && <ProjectSpendChart rows={report.chart} />}

      {report.tables.map((table) => (
        <Card key={table.title} title={table.title}>
          <ReportTable table={table} />
        </Card>
      ))}
    </div>
  );
}
