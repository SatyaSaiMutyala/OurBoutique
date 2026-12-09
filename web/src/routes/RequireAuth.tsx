import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { paths } from '../constants/routes';
import { useAuth } from '../store';

/** Booking, orders and account need a signed-in customer; others go to /login?next=… */
export function RequireAuth() {
  const { signedIn } = useAuth();
  const location = useLocation();
  if (!signedIn) return <Navigate to={paths.login(location.pathname + location.search)} replace />;
  return <Outlet />;
}
