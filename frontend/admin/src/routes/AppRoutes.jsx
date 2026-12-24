import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AdminLayout from '../components/layout/AdminLayout.jsx';
import LoginPage from '../pages/Login/LoginPage.jsx';
import DashboardOverview from '../pages/Dashboard/DashboardOverview.jsx';
import OrdersPage from '../pages/Orders/OrdersPage.jsx';
import UsersPage from '../pages/Users/UsersPage.jsx';
import RmDashboardPage from '../pages/RmDashboard/RmDashboardPage.jsx';
import RolesPage from '../pages/Roles/RolesPage.jsx';
import BusinessesPage from '../pages/Businesses/BusinessesPage.jsx';
import ProductsPage from '../pages/Products/ProductsPage.jsx';
import BookingsPage from '../pages/Bookings/BookingsPage.jsx';
import PaymentsPage from '../pages/Payments/PaymentsPage.jsx';
import AnalyticsPage from '../pages/Analytics/AnalyticsPage.jsx';
import SupportPage from '../pages/Support/SupportPage.jsx';
import NotificationsPage from '../pages/Notifications/NotificationsPage.jsx';
import ActivityLogsPage from '../pages/ActivityLogs/ActivityLogsPage.jsx';
import SettingsPage from '../pages/Settings/SettingsPage.jsx';

function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas text-ink text-sm">
        Restoring session...
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth><AdminLayout /></RequireAuth>}>
        <Route index element={<DashboardOverview />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="rm-dashboard" element={<RmDashboardPage />} />
        <Route path="roles" element={<RolesPage />} />
        <Route path="businesses" element={<BusinessesPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="activity-logs" element={<ActivityLogsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
