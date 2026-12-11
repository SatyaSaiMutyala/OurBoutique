import type { ComponentType } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { paths, type AccountSection } from '../../../constants/routes';
import { isAccountSection } from '../../../data/account';
import { AccountHome } from './components/AccountHome';
import { AddressesPage } from './components/AddressesPage';
import { HelpPage } from './components/HelpPage';
import { MeasurementsPage } from './components/MeasurementsPage';
import { OrdersTab } from './components/OrdersTab';
import { PaymentsPage } from './components/PaymentsPage';
import { RewardsTab } from './components/RewardsTab';

const SECTIONS: Record<AccountSection, ComponentType> = {
  orders: OrdersTab,
  rewards: RewardsTab,
  measurements: MeasurementsPage,
  addresses: AddressesPage,
  payments: PaymentsPage,
  help: HelpPage,
};

/**
 * /account (Account tab) and /account/:section on phones — the customer app's Account, Orders and
 * Rewards tabs, plus app-style pushed screens for measurements, addresses, payments and help.
 */
export function AccountScreen() {
  const { section } = useParams<{ section?: string }>();
  if (section === undefined) return <AccountHome />;
  // Same as the desktop account page: unknown sections fall back to the overview.
  if (!isAccountSection(section)) return <Navigate to={paths.account()} replace />;
  const Section = SECTIONS[section];
  return <Section key={section} />;
}
