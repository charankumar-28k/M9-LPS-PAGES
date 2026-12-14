import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, getDashboardPathForRole, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import ProtectedRoute from './routes/ProtectedRoute';
import Login from './components/auth/Login';
import AppLayout from './components/layout/AppLayout';
import DashboardOverview from './pages/DashboardOverview';
import EnquiryManagementPage from './pages/EnquiryManagementPage';
import EnquiryDetailsPage from './pages/EnquiryDetailsPage';
import CustomersPage from './pages/CustomersPage';
import FollowUpsPage from './pages/FollowUpsPage';
import QuotationsPage from './pages/QuotationsPage';
import BookingsPage from './pages/BookingsPage';
import BookingTrackPage from './pages/BookingTrackPage';
import CommunicationsPage from './pages/CommunicationsPage';
import TasksPage from './pages/TasksPage';
import NotificationsPage from './pages/NotificationsPage';
import ReportsPage from './pages/ReportsPage';
import { ProfilePage, SettingsPage } from './pages/ProfileAndSettingsPage';

function CrmDashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={getDashboardPathForRole(user?.role)} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter basename="/rm">
          <Routes>
            {/* Public Login Route */}
            <Route path="/login" element={<Login />} />

            {/* Role-Aware Dashboard Redirects */}
            <Route
              path="/crm-dashboard"
              element={
                <ProtectedRoute>
                  <CrmDashboardRedirect />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AppLayout>
                    <DashboardOverview />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/rm-dashboard"
              element={
                <ProtectedRoute allowedRoles={['RM']}>
                  <AppLayout>
                    <DashboardOverview />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Protected CRM Sub-Routes */}
            <Route
              path="/enquiries"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <EnquiryManagementPage onlyMine />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-enquiries"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <EnquiryManagementPage onlyMine />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/enquiries/:id"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <EnquiryDetailsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <CustomersPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/follow-ups"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <FollowUpsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/quotations"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <QuotationsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <BookingsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/:bookingId/track"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <BookingTrackPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/booking-calendar"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <BookingsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/communications"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <CommunicationsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <TasksPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <NotificationsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ReportsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ProfilePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <SettingsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Default & Fallback */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <CrmDashboardRedirect />
                </ProtectedRoute>
              }
            />
            <Route
              path="*"
              element={
                <ProtectedRoute>
                  <CrmDashboardRedirect />
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}
