import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { useAuthStore } from '@/store/authStore';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import LeaveApply from '@/pages/LeaveApply';
import LeaveMy from '@/pages/LeaveMy';
import LeaveDetail from '@/pages/LeaveDetail';
import ApprovalPending from '@/pages/ApprovalPending';
import ApprovalHistory from '@/pages/ApprovalHistory';
import Quota from '@/pages/Quota';
import AttendanceCheckin from '@/pages/AttendanceCheckin';
import AttendanceCalendar from '@/pages/AttendanceCalendar';
import AttendanceException from '@/pages/AttendanceException';
import Stats from '@/pages/Stats';
import Settings from '@/pages/Settings';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { currentUser, token } = useAuthStore();
  if (!currentUser || !token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/leave/apply" element={<LeaveApply />} />
          <Route path="/leave/my" element={<LeaveMy />} />
          <Route path="/leave/:id" element={<LeaveDetail />} />
          <Route path="/approval/pending" element={<ApprovalPending />} />
          <Route path="/approval/history" element={<ApprovalHistory />} />
          <Route path="/quota" element={<Quota />} />
          <Route path="/attendance/checkin" element={<AttendanceCheckin />} />
          <Route path="/attendance/calendar" element={<AttendanceCalendar />} />
          <Route path="/attendance/exception" element={<AttendanceException />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
