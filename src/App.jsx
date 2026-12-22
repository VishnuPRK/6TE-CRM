import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { RequireAuth } from '@/features/auth/AuthContext';
import LoginPage from '@/features/auth/LoginPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import ProjectsPage from '@/features/projects/ProjectsPage';
import NewProjectPage from '@/features/projects/NewProjectPage';
import ProjectDetailPage from '@/features/projects/ProjectDetailPage';
import WorkDetailPage from '@/features/projects/WorkDetailPage';
import WorkersPage from '@/features/workers/WorkersPage';
import AttendancePage from '@/features/attendance/AttendancePage';
import SalaryPage from '@/features/salary/SalaryPage';
import MaterialsPage from '@/features/materials/MaterialsPage';
import ExpensesPage from '@/features/expenses/ExpensesPage';
import AddSpendPage from '@/features/expenses/AddSpendPage';
import ReportsPage from '@/features/reports/ReportsPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/new" element={<NewProjectPage />} />
        <Route path="projects/:projectId" element={<ProjectDetailPage />} />
        <Route path="projects/:projectId/works/:workId" element={<WorkDetailPage />} />
        <Route path="workers" element={<WorkersPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="salary" element={<SalaryPage />} />
        <Route path="materials" element={<MaterialsPage />} />
        <Route path="expenses" element={<ExpensesPage />} />
        <Route path="expenses/new" element={<AddSpendPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
