import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components/layout';
import { ROUTES, paths } from '../constants/routes';
import { useOrders } from '../store';
import { Logout } from './Logout';
import { RequireAuth } from './RequireAuth';

/* Pages are code-split: each route loads its own chunk. */
const Account = lazy(() => import('../pages/Account').then(m => ({ default: m.Account })));
const BookingFlow = lazy(() => import('../pages/Book').then(m => ({ default: m.BookingFlow })));
const BookReview = lazy(() => import('../pages/BookReview').then(m => ({ default: m.BookReview })));
const BoutiqueDetail = lazy(() => import('../pages/BoutiqueDetail').then(m => ({ default: m.BoutiqueDetail })));
const Boutiques = lazy(() => import('../pages/Boutiques').then(m => ({ default: m.Boutiques })));
const Festive = lazy(() => import('../pages/Festive').then(m => ({ default: m.Festive })));
const Home = lazy(() => import('../pages/Home').then(m => ({ default: m.Home })));
const Login = lazy(() => import('../pages/Login').then(m => ({ default: m.Login })));
const NotFound = lazy(() => import('../pages/NotFound').then(m => ({ default: m.NotFound })));
const OrderConfirmed = lazy(() => import('../pages/OrderConfirmed').then(m => ({ default: m.OrderConfirmed })));
const OrderDelivered = lazy(() => import('../pages/OrderDelivered').then(m => ({ default: m.OrderDelivered })));
const Payment = lazy(() => import('../pages/Payment').then(m => ({ default: m.Payment })));
const TrackOrder = lazy(() => import('../pages/TrackOrder').then(m => ({ default: m.TrackOrder })));

/** "Track Order" in the nav → the most relevant active order. */
function TrackLatest() {
  const { spotlight } = useOrders();
  return <Navigate to={spotlight ? paths.track(spotlight.id) : paths.account('orders')} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path={ROUTES.HOME} element={<Home />} />
        <Route path={ROUTES.BOUTIQUES} element={<Boutiques />} />
        <Route path={ROUTES.BOUTIQUE} element={<BoutiqueDetail />} />
        <Route path={ROUTES.FESTIVE} element={<Festive />} />
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.LOGOUT} element={<Logout />} />

        <Route element={<RequireAuth />}>
          <Route path={ROUTES.BOOK} element={<BookingFlow />} />
          <Route path={ROUTES.BOOK_REVIEW} element={<BookReview />} />
          <Route path={ROUTES.ORDER_CONFIRMED} element={<OrderConfirmed />} />
          <Route path={ROUTES.PAY} element={<Payment />} />
          <Route path={ROUTES.DELIVERED} element={<OrderDelivered />} />
          <Route path={ROUTES.TRACK} element={<TrackOrder />} />
          <Route path={ROUTES.TRACK_LATEST} element={<TrackLatest />} />
          <Route path={ROUTES.ACCOUNT} element={<Account />} />
          <Route path={ROUTES.ACCOUNT_SECTION} element={<Account />} />
        </Route>

        <Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
      </Route>
    </Routes>
  );
}
