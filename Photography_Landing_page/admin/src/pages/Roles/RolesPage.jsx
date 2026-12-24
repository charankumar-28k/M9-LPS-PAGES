import { Navigate } from 'react-router-dom';

// Team & Roles management is handled by UsersPage (/users)
export default function RolesPage() {
  return <Navigate to="/users" replace />;
}
