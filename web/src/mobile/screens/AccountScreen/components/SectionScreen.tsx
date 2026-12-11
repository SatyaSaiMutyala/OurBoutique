import type { ReactNode } from 'react';
import { paths } from '../../../../constants/routes';
import { AppHeader, AppScreen } from '../../../components';

type Props = { title: string; subtitle?: string; right?: ReactNode; children: ReactNode; footer?: ReactNode };

/** Pushed account screen: gradient header with back (→ Account) and edge-to-edge white bands. */
export function SectionScreen({ title, subtitle, right, children, footer }: Props) {
  return (
    <AppScreen header={<AppHeader title={title} subtitle={subtitle} right={right} backTo={paths.account()} />} padding="0 0 24px" footer={footer}>
      {children}
    </AppScreen>
  );
}
