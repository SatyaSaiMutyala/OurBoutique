import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../components/common';
import { GridContainer, GridItem } from '../../components/layout';
import { paths, type AccountSection } from '../../constants/routes';
import { isAccountSection } from '../../data/account';
import { AccountPills, AccountSidebar } from '../../features/account/components/AccountMenu';
import { AddressesSection } from '../../features/account/components/AddressesSection';
import { HelpSection } from '../../features/account/components/HelpSection';
import { OrdersOverview, OrdersSection } from '../../features/account/components/OrdersSection';
import { PaymentMethodsSection } from '../../features/account/components/PaymentMethodsSection';
import { ProfileHeader } from '../../features/account/components/ProfileHeader';
import { RewardsSection } from '../../features/account/components/RewardsSection';
import { MeasurementsOverview, MeasurementsSection } from '../../features/account/components/SavedMeasurements';
import { MyBagCard } from '../../features/account/components/MyBagCard';
import { ScratchCard } from '../../features/account/components/ScratchCard';
import { useAddresses, useAuth, useCart, useOrders, useProfileMeasurements, useSavedPayments, useShopOrders } from '../../store';
import { brand } from '../../theme/tokens';

/**
 * /account (overview) and /account/:section (one section in the main column), redesign v2:
 * pink profile hero, sidebar with the pink nav pill + My Bag, My orders with Tailoring / Shop tabs (`?tab=shop`).
 */
export function Account() {
  const { section } = useParams<{ section?: string }>();
  const { user } = useAuth();
  const { orders } = useOrders();
  const { orders: shopOrders } = useShopOrders();
  const { count: bagCount } = useCart();
  const navigate = useNavigate();

  // Measured by tailors at home visits — read-only here.
  const people = useProfileMeasurements();
  // Saved to the account (the API); shared with checkout and the visit step.
  const addressBook = useAddresses();
  const { methods, setMethods } = useSavedPayments();

  if (section !== undefined && !isAccountSection(section)) return <Navigate to={paths.account()} replace />;

  const logout = () => navigate(paths.logout);

  // The design highlights "My orders" on the overview.
  const active: AccountSection = section ?? 'orders';

  const sections: Record<AccountSection, ReactNode> = {
    orders: <OrdersSection orders={orders} />,
    measurements: <MeasurementsSection people={people} />,
    addresses: <AddressesSection addresses={addressBook.addresses} onSave={addressBook.save} onSetDefault={addressBook.setDefault} onRemove={addressBook.remove} />,
    rewards: <RewardsSection user={user} />,
    payments: <PaymentMethodsSection methods={methods} onChange={setMethods} />,
    help: <HelpSection />,
  };

  return (
    <>
      <ProfileHeader user={user} orderCount={orders.length + shopOrders.length} peopleCount={people.length} bagCount={bagCount} />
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
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, alignSelf: 'flex-start', fontSize: 14.5, fontWeight: 700, color: brand.magenta }}
                >
                  <Icon name="chevronLeft" size={16} color={brand.magenta} />
                  Account overview
                </Link>
                {sections[section]}
              </Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.75 }}>
                <OrdersOverview orders={orders} />
                <GridContainer spacing={2.5}>
                  <GridItem size={{ xs: 12, sm: 6 }}>
                    <MeasurementsOverview people={people} />
                  </GridItem>
                  <GridItem size={{ xs: 12, sm: 6 }}>
                    <ScratchCard />
                  </GridItem>
                </GridContainer>
                <MyBagCard />
              </Box>
            )}
          </GridItem>
        </GridContainer>
      </Box>
    </>
  );
}
