import { useEffect, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { useSnackbar } from '../components/feedback';
import { paths } from '../constants/routes';
import { useAuth } from '../store';

/**
 * Signs out from outside the protected routes. (Signing out while a protected page is
 * mounted would make RequireAuth redirect to /login before the navigation home lands.)
 */
export function Logout() {
  const { signOut } = useAuth();
  const { showSuccess } = useSnackbar();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    signOut();
    showSuccess('You’re logged out');
  }, [signOut, showSuccess]);
  return <Navigate to={paths.home} replace />;
}
