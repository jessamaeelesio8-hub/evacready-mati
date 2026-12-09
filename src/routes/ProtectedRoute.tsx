import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AppShell } from '../components/layout/AppShell';
import type { Role } from '../types/models';

export function ProtectedRoute({ requiredRole }: { requiredRole: Role }) {
  const { isAuthenticated, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-bg text-muted">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-navy border-t-transparent" />
          <p className="text-[13px]">Loading your session…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  const actualRole: Role = profile?.role === 'admin' ? 'admin' : 'standard_user';
  if (actualRole !== requiredRole) {
    return <Navigate to={actualRole === 'admin' ? '/admin' : '/app'} replace />;
  }

  return (
    <AppShell role={requiredRole}>
      <Outlet />
    </AppShell>
  );
}
