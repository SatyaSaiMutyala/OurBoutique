import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AdminLayout } from '../components/layout/AdminLayout';
import { PageLoader } from '../components/layout/PageLoader';
import { useAppSelector } from '../store/hooks';

const DashboardPage = lazy(() => import('../pages/Dashboard/DashboardPage'));
const CustomersPage = lazy(() => import('../pages/Customers/CustomersPage'));
const CustomerDetailPage = lazy(() => import('../pages/Customers/CustomerDetailPage'));
const BoutiquesPage = lazy(() => import('../pages/Boutiques/BoutiquesPage'));
const BoutiqueDetailPage = lazy(() => import('../pages/Boutiques/BoutiqueDetailPage'));
const AgentsPage = lazy(() => import('../pages/Agents/AgentsPage'));
const ServicesPage = lazy(() => import('../pages/Services/ServicesPage'));
const OrdersPage = lazy(() => import('../pages/Orders/OrdersPage'));
const OrderDetailPage = lazy(() => import('../pages/Orders/OrderDetailPage'));
const DressesPage = lazy(() => import('../pages/Dresses/DressesPage'));
const DressOrdersPage = lazy(() => import('../pages/DressOrders/DressOrdersPage'));
const DressOrderDetailPage = lazy(() => import('../pages/DressOrders/DressOrderDetailPage'));
const MoneyPage = lazy(() => import('../pages/Money/MoneyPage'));
const OffersPage = lazy(() => import('../pages/Offers/OffersPage'));
const ContentPage = lazy(() => import('../pages/Content/ContentPage'));
const ReviewsPage = lazy(() => import('../pages/Reviews/ReviewsPage'));
const NotificationsPage = lazy(() => import('../pages/Notifications/NotificationsPage'));
const SettingsPage = lazy(() => import('../pages/Settings/SettingsPage'));
const AdminsPage = lazy(() => import('../pages/Admins/AdminsPage'));
const LoginPage = lazy(() => import('../pages/Login/LoginPage'));
const NotFoundPage = lazy(() => import('../pages/NotFound/NotFoundPage'));

/** Every route below needs a signed-in admin. */
function RequireAdmin({ children }: { children: ReactNode }) {
  const signedIn = useAppSelector(s => s.ui.signedIn);
  const location = useLocation();
  return signedIn ? children : <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <Suspense fallback={<PageLoader />}>
            <LoginPage />
          </Suspense>
        }
      />
      <Route
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="customers/:id" element={<CustomerDetailPage />} />
        <Route path="boutiques" element={<BoutiquesPage />} />
        <Route path="boutiques/:id" element={<BoutiqueDetailPage />} />
        <Route path="delivery-partners" element={<AgentsPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
        <Route path="dresses" element={<DressesPage />} />
        <Route path="dress-orders" element={<DressOrdersPage />} />
        <Route path="dress-orders/:id" element={<DressOrderDetailPage />} />
        <Route path="money" element={<MoneyPage />} />
        <Route path="offers" element={<OffersPage />} />
        <Route path="content" element={<ContentPage />} />
        <Route path="reviews" element={<ReviewsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="admins" element={<AdminsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
