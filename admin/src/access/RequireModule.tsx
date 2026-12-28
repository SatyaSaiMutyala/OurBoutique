import type { ReactNode } from 'react';
import { PageLoader } from '../components/layout/PageLoader';
import type { AdminModule } from '../contract';
import { useAccess } from './access';
import { NoAccess } from './NoAccess';

/** A page of a module: opens with View or Edit; None → a short "no access" note. */
export function RequireModule({ module, children }: { module: AdminModule; children: ReactNode }) {
  const { loaded, can } = useAccess();
  if (!loaded) return <PageLoader />;
  return can(module) ? children : <NoAccess />;
}
