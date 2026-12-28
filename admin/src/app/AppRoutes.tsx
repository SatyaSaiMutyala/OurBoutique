import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AdminLayout } from '../components/layout/AdminLayout';
import { PageLoader } from '../components/layout/PageLoader';
import { RequireModule } from '../access/RequireModule';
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
const SeoPage = lazy(() => import('../pages/Seo/SeoPage'));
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
        <Route path="customers" element={<RequireModule module="customers"><CustomersPage /></RequireModule>} />
        <Route path="customers/:id" element={<RequireModule module="customers"><CustomerDetailPage /></RequireModule>} />
        <Route path="boutiques" element={<RequireModule module="boutiques"><BoutiquesPage /></RequireModule>} />
        <Route path="boutiques/:id" element={<RequireModule module="boutiques"><BoutiqueDetailPage /></RequireModule>} />
        <Route path="delivery-partners" element={<RequireModule module="deliveryPartners"><AgentsPage /></RequireModule>} />
        <Route path="services" element={<RequireModule module="services"><ServicesPage /></RequireModule>} />
        <Route path="orders" element={<RequireModule module="orders"><OrdersPage /></RequireModule>} />
        <Route path="orders/:id" element={<RequireModule module="orders"><OrderDetailPage /></RequireModule>} />
        <Route path="dresses" element={<RequireModule module="dresses"><DressesPage /></RequireModule>} />
        <Route path="dress-orders" element={<RequireModule module="dressOrders"><DressOrdersPage /></RequireModule>} />
        <Route path="dress-orders/:id" element={<RequireModule module="dressOrders"><DressOrderDetailPage /></RequireModule>} />
        <Route path="money" element={<RequireModule module="money"><MoneyPage /></RequireModule>} />
        <Route path="offers" element={<RequireModule module="offers"><OffersPage /></RequireModule>} />
        <Route path="content" element={<RequireModule module="content"><ContentPage /></RequireModule>} />
        <Route path="reviews" element={<RequireModule module="reviews"><ReviewsPage /></RequireModule>} />
        <Route path="notifications" element={<RequireModule module="notifications"><NotificationsPage /></RequireModule>} />
        <Route path="seo" element={<RequireModule module="seo"><SeoPage /></RequireModule>} />
        <Route path="settings" element={<RequireModule module="settings"><SettingsPage /></RequireModule>} />
        <Route path="admins" element={<RequireModule module="admins"><AdminsPage /></RequireModule>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
