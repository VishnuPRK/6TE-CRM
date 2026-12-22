import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { formatLong, todayISO } from '@/lib/dates';
import { AddSpendForm } from './components/AddSpendForm';
import './expenses.css';

/** Phone screen: quick spend entry from the bottom bar. */
export default function AddSpendPage() {
  const navigate = useNavigate();
  return (
    <div className="page page--narrow">
      <PageHeader title="Add spend" subtitle={formatLong(todayISO(), { year: false })} />
      <AddSpendForm showDate={false} autoFocus onSaved={() => navigate('/')} />
    </div>
  );
}
