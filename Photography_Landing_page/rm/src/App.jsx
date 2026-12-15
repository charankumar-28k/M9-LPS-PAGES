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
import PmDashboardPage from './pages/PmDashboardPage';
import PmOrdersPage from './pages/PmOrdersPage';
import PmProductionPage from './pages/PmProductionPage';
import PmDeliveriesPage from './pages/PmDeliveriesPage';
import PmCatalogPage from './pages/PmCatalogPage';
import PmAnalyticsPage from './pages/PmAnalyticsPage';
import {
  PmNotificationsPage,
  PmProfilePage,
  PmSettingsPage,
} from './pages/PmProfilePages';

function CrmDashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={getDashboardPathForRole(user?.role)} replace />;
}

function RoleAwareUtility({ rmComponent, pmComponent }) {
  const { user } = useAuth();
  return user?.role === 'PM' ? pmComponent : rmComponent;
}

export default function App() {
  const routerBase =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/rm')
      ? '/rm'
      : '/';

  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter basename={routerBase}>
          <Routes>
            {/* Public Single Sign-In Route (RM & PM) */}
            <Route path="/login" element={<Login />} />

            {/* Role-Aware Dashboard Redirect */}
            <Route
              path="/crm-dashboard"
              element={
                <ProtectedRoute>
                  <CrmDashboardRedirect />
                </ProtectedRoute>
              }
            />

            {/* RM-Only Protected Routes (completely hidden/blocked for PM) */}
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
            <Route
              path="/enquiries"
              element={
                <ProtectedRoute allowedRoles={['RM', 'Admin']}>
                  <AppLayout>
                    <EnquiryManagementPage onlyMine />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-enquiries"
              element={
                <ProtectedRoute allowedRoles={['RM', 'Admin']}>
                  <AppLayout>
                    <EnquiryManagementPage onlyMine />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/enquiries/:id"
              element={
                <ProtectedRoute allowedRoles={['RM', 'Admin']}>
                  <AppLayout>
                    <EnquiryDetailsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers"
              element={
                <ProtectedRoute allowedRoles={['RM', 'Admin']}>
                  <AppLayout>
                    <CustomersPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/follow-ups"
              element={
                <ProtectedRoute allowedRoles={['RM', 'Admin']}>
                  <AppLayout>
                    <FollowUpsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/quotations"
              element={
                <ProtectedRoute allowedRoles={['RM', 'Admin']}>
                  <AppLayout>
                    <QuotationsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings"
              element={
                <ProtectedRoute allowedRoles={['RM', 'Admin']}>
                  <AppLayout>
                    <BookingsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/:bookingId/track"
              element={
                <ProtectedRoute allowedRoles={['RM', 'Admin']}>
                  <AppLayout>
                    <BookingTrackPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/booking-calendar"
              element={
                <ProtectedRoute allowedRoles={['RM', 'Admin']}>
                  <AppLayout>
                    <BookingsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/communications"
              element={
                <ProtectedRoute allowedRoles={['RM', 'Admin']}>
                  <AppLayout>
                    <CommunicationsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks"
              element={
                <ProtectedRoute allowedRoles={['RM', 'Admin']}>
                  <AppLayout>
                    <TasksPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute allowedRoles={['RM', 'Admin']}>
                  <AppLayout>
                    <ReportsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* PM-Only Protected Routes (completely hidden/blocked for RM) */}
            <Route
              path="/pm-dashboard"
              element={
                <ProtectedRoute allowedRoles={['PM']}>
                  <AppLayout>
                    <PmDashboardPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/pm-orders"
              element={
                <ProtectedRoute allowedRoles={['PM']}>
                  <AppLayout>
                    <PmOrdersPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/pm-production"
              element={
                <ProtectedRoute allowedRoles={['PM']}>
                  <AppLayout>
                    <PmProductionPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/pm-deliveries"
              element={
                <ProtectedRoute allowedRoles={['PM']}>
                  <AppLayout>
                    <PmDeliveriesPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/pm-catalog"
              element={
                <ProtectedRoute allowedRoles={['PM']}>
                  <AppLayout>
                    <PmCatalogPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/pm-analytics"
              element={
                <ProtectedRoute allowedRoles={['PM']}>
                  <AppLayout>
                    <PmAnalyticsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Shared Utility Routes with Role-Isolated Views */}
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <RoleAwareUtility
                      rmComponent={<NotificationsPage />}
                      pmComponent={<PmNotificationsPage />}
                    />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <RoleAwareUtility
                      rmComponent={<ProfilePage />}
                      pmComponent={<PmProfilePage />}
                    />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <RoleAwareUtility
                      rmComponent={<SettingsPage />}
                      pmComponent={<PmSettingsPage />}
                    />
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
