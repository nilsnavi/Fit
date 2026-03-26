import { Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from '../pages/HomePage';
import { WorkoutPage } from '../pages/WorkoutPage';
import { HistoryPage } from '../pages/HistoryPage';
import { OfflinePage } from '../pages/OfflinePage';
import { TemplatesPage } from '../pages/TemplatesPage';
import { ProfilePage } from '../pages/ProfilePage';
import { AppShell } from '../widgets/layout/AppShell';

export function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/workout" element={<WorkoutPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/templates" element={<TemplatesPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/offline" element={<OfflinePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
