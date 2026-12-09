import { useState, type ReactNode } from 'react';
import { Box } from '@mui/material';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../components/common';
import { GridContainer, GridItem } from '../../components/layout';
import { paths, type AccountSection } from '../../constants/routes';
import { isAccountSection } from '../../data/account';
import { addresses, savedPaymentMethods, savedPeople } from '../../data/user';
import { AccountPills, AccountSidebar } from '../../features/account/components/AccountMenu';
import { AddressesSection } from '../../features/account/components/AddressesSection';
import { HelpSection } from '../../features/account/components/HelpSection';
import { OrdersOverview, OrdersSection } from '../../features/account/components/OrdersSection';
import { PaymentMethodsSection } from '../../features/account/components/PaymentMethodsSection';
import { ProfileHeader } from '../../features/account/components/ProfileHeader';
import { RewardsSection } from '../../features/account/components/RewardsSection';
import { MeasurementsOverview, MeasurementsSection } from '../../features/account/components/SavedMeasurements';
import { ScratchCard } from '../../features/account/components/ScratchCard';
import { useAuth, useOrders } from '../../store';
import type { PersonMeasurements } from '../../types/models';

/** /account (overview, design 09) and /account/:section (one section in the main column). */
export function Account() {
  const { section } = useParams<{ section?: string }>();
  const { user } = useAuth();
  const { orders } = useOrders();
  const navigate = useNavigate();

  // Local copies until the profile APIs exist.
  const [people, setPeople] = useState(() => savedPeople.map(p => ({ ...p, values: [...p.values] })));
  const [addressList, setAddressList] = useState(() => addresses.map(a => ({ ...a })));
  const [methods, setMethods] = useState(() => [...savedPaymentMethods]);

  if (section !== undefined && !isAccountSection(section)) return <Navigate to={paths.account()} replace />;

  const savePerson = (person: PersonMeasurements) =>
    setPeople(list => (list.some(p => p.id === person.id) ? list.map(p => (p.id === person.id ? person : p)) : [...list, person]));

  const logout = () => navigate(paths.logout);

  // The design highlights "My orders" on the overview.
  const active: AccountSection = section ?? 'orders';

  const sections: Record<AccountSection, ReactNode> = {
    orders: <OrdersSection orders={orders} />,
    measurements: <MeasurementsSection people={people} onSave={savePerson} />,
    addresses: <AddressesSection addresses={addressList} onChange={setAddressList} />,
    rewards: <RewardsSection user={user} />,
    payments: <PaymentMethodsSection methods={methods} onChange={setMethods} />,
    help: <HelpSection />,
  };

  return (
    <>
      <ProfileHeader user={user} orderCount={orders.length} peopleCount={people.length} />
      <Box component="section" className="wrap" sx={{ pt: { xs: 2.5, md: 3.75 }, pb: { xs: 7, md: 10 } }}>
        <Box sx={{ display: { xs: 'block', md: 'none' }, mb: 2.5 }}>
          <AccountPills active={active} onLogout={logout} />
        </Box>
        <GridContainer columnSpacing={{ xs: 0, md: 3, lg: 3.75 }} rowSpacing={0}>
          <GridItem size={{ md: 4, lg: 3 }} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Box sx={{ position: 'sticky', top: 96 }}>
              <AccountSidebar active={active} onLogout={logout} />
            </Box>
          </GridItem>
          <GridItem size={{ xs: 12, md: 8, lg: 9 }} sx={{ minWidth: 0 }}>
            {section ? (
              <Box key={section} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Link
                  to={paths.account()}
                  className="fade"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, alignSelf: 'flex-start', fontSize: 14, fontWeight: 700 }}
                >
                  <Icon name="chevronLeft" size={16} />
                  Account overview
                </Link>
                {sections[section]}
              </Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.75 }}>
                <OrdersOverview orders={orders} />
                <GridContainer spacing={2.5}>
                  <GridItem size={{ xs: 12, sm: 6 }}>
                    <MeasurementsOverview people={people} onSave={savePerson} />
                  </GridItem>
                  <GridItem size={{ xs: 12, sm: 6 }}>
                    <ScratchCard />
                  </GridItem>
                </GridContainer>
              </Box>
            )}
          </GridItem>
        </GridContainer>
      </Box>
    </>
  );
}
