import {
  LayoutDashboard, ClipboardList, Users, UserCheck, Package, CalendarCheck,
  CreditCard, BarChart3, LifeBuoy, Bell, ScrollText, Settings,
} from 'lucide-react';

export const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, group: 'MAIN MENU' },
  { path: '/orders', label: 'Orders', icon: ClipboardList, group: 'MAIN MENU' },
  { path: '/users', label: 'Team & Roles', icon: Users, group: 'MAIN MENU' },
  { path: '/rm-dashboard', label: 'Assigned RM Task', icon: UserCheck, group: 'MAIN MENU' },
  { path: '/bookings', label: 'Bookings Management', icon: CalendarCheck, group: 'MAIN MENU' },
  { path: '/products', label: 'Add Services & Product', icon: Package, group: 'MAIN MENU' },
  { path: '/payments', label: 'Payments & Transactions', icon: CreditCard, group: 'MAIN MENU' },
  { path: '/analytics', label: 'Analytics & Reports', icon: BarChart3, group: 'ANALYTICS & OPERATIONS' },
  { path: '/support', label: 'Support & Complaints', icon: LifeBuoy, group: 'ANALYTICS & OPERATIONS' },
  { path: '/notifications', label: 'Notifications', icon: Bell, group: 'ANALYTICS & OPERATIONS' },
  { path: '/activity-logs', label: 'Activity Logs', icon: ScrollText, group: 'ANALYTICS & OPERATIONS' },
  { path: '/settings', label: 'System Settings', icon: Settings, group: 'ANALYTICS & OPERATIONS' },
];
