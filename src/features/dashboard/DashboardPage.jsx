import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ReceiptText } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, Card, EmptyState, Stat } from '@/components/ui';
import { MOBILE_QUERY, useMediaQuery } from '@/hooks/useMediaQuery';
import { inr } from '@/lib/format';
import { formatLong, todayISO } from '@/lib/dates';
import { useStore } from '@/store/AppProvider';
import { dailyTotals, filterExpenses, isActive, portfolioStats, sum } from '@/store/selectors';
import { ExpenseTable } from '@/features/expenses/components/ExpenseTable';
import { BudgetList } from './components/BudgetList';
import { DailySpendsCard } from './components/DailySpendsCard';
import { PortfolioHero } from './components/PortfolioHero';
import { ProjectAlert } from './components/ProjectAlert';
import './dashboard.css';

export default function DashboardPage() {
  const { state } = useStore();
  const today = todayISO();
  const isMobile = useMediaQuery(MOBILE_QUERY);

  const portfolio = useMemo(() => portfolioStats(state, today), [state, today]);
  const days = useMemo(() => dailyTotals(state, 7, today), [state, today]);
  const todaysSpends = useMemo(
    () => filterExpenses(state, { from: today, to: today }).sort((a, b) => b.amount - a.amount),
    [state, today],
  );

  const activeRows = portfolio.rows.filter((r) => isActive(r.project));
  const alerts = activeRows.filter((r) => r.stats.over || r.stats.late);

  if (isMobile) {
    return (
      <div className="page">
        <PageHeader title="Dashboard" subtitle={formatLong(today, { year: false })} />
        <PortfolioHero portfolio={portfolio} compact />
        <div className="grid grid--2 grid--keep">
          <Card className="card--tight">
            <Stat label="Today's spends" value={inr(sum(todaysSpends, 'amount'))} />
          </Card>
          <Card className="card--tight">
            <Stat label="Active projects" value={`${portfolio.active} of ${state.projects.length}`} />
          </Card>
        </div>
        <Card title="Budget used">
          <BudgetList rows={activeRows} variant="percent" />
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        title="Dashboard"
        subtitle={formatLong(today)}
        actions={
          <>
            <Button to="/attendance">Mark attendance</Button>
            <Button to="/expenses" variant="primary">
              Add spend
            </Button>
          </>
        }
      />

      {alerts.map(({ project, stats }) => (
        <ProjectAlert key={project.id} project={project} stats={stats} />
      ))}

      <PortfolioHero portfolio={portfolio} />

      <div className="grid grid--2">
        <Card
          title="Budget and spent"
          action={
            <Link to="/projects" className="link">
              All projects
            </Link>
          }
        >
          <BudgetList rows={activeRows} />
        </Card>
        <DailySpendsCard days={days} today={today} />
      </div>

      <Card
        title="Today's spends"
        action={
          todaysSpends.length > 0 && (
            <Link to="/expenses" className="link">
              See all {todaysSpends.length}
            </Link>
          )
        }
      >
        {todaysSpends.length ? (
          <ExpenseTable rows={todaysSpends.slice(0, 5)} />
        ) : (
          <EmptyState icon={ReceiptText} title="Nothing spent yet today" action={<Button to="/expenses">Add spend</Button>} />
        )}
      </Card>
    </div>
  );
}
