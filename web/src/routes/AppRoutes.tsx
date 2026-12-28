import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components/layout';
import { ROUTES, paths } from '../constants/routes';
import { useOrders } from '../store';
import { Adaptive } from './Adaptive';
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
const Tailoring = lazy(() => import('../pages/Tailoring').then(m => ({ default: m.Tailoring })));
const Shop = lazy(() => import('../pages/Shop').then(m => ({ default: m.Shop })));
const ShopCategory = lazy(() => import('../pages/ShopCategory').then(m => ({ default: m.ShopCategory })));
const Product = lazy(() => import('../pages/Product').then(m => ({ default: m.Product })));
const Search = lazy(() => import('../pages/Search').then(m => ({ default: m.Search })));
const Cart = lazy(() => import('../pages/Cart').then(m => ({ default: m.Cart })));
const Checkout = lazy(() => import('../pages/Checkout').then(m => ({ default: m.Checkout })));
const Notifications = lazy(() => import('../pages/Notifications').then(m => ({ default: m.Notifications })));
const Saved = lazy(() => import('../pages/Saved').then(m => ({ default: m.Saved })));
const ShopOrder = lazy(() => import('../pages/ShopOrder').then(m => ({ default: m.ShopOrder })));

/* Phone widths: the customer-app screens (mobile/user-app ported to web). */
const AccountScreen = lazy(() => import('../mobile/screens/AccountScreen').then(m => ({ default: m.AccountScreen })));
const BookScreen = lazy(() => import('../mobile/screens/BookScreen').then(m => ({ default: m.BookScreen })));
const BookReviewScreen = lazy(() => import('../mobile/screens/BookReviewScreen').then(m => ({ default: m.BookReviewScreen })));
const BoutiqueDetailScreen = lazy(() => import('../mobile/screens/BoutiqueDetailScreen').then(m => ({ default: m.BoutiqueDetailScreen })));
const BoutiquesScreen = lazy(() => import('../mobile/screens/BoutiquesScreen').then(m => ({ default: m.BoutiquesScreen })));
const FestiveScreen = lazy(() => import('../mobile/screens/FestiveScreen').then(m => ({ default: m.FestiveScreen })));
const HomeScreen = lazy(() => import('../mobile/screens/HomeScreen').then(m => ({ default: m.HomeScreen })));
const LoginScreen = lazy(() => import('../mobile/screens/LoginScreen').then(m => ({ default: m.LoginScreen })));
const NotFoundScreen = lazy(() => import('../mobile/screens/NotFoundScreen').then(m => ({ default: m.NotFoundScreen })));
const BookingConfirmedScreen = lazy(() => import('../mobile/screens/BookingConfirmedScreen').then(m => ({ default: m.BookingConfirmedScreen })));
const DeliveredScreen = lazy(() => import('../mobile/screens/DeliveredScreen').then(m => ({ default: m.DeliveredScreen })));
const PaymentScreen = lazy(() => import('../mobile/screens/PaymentScreen').then(m => ({ default: m.PaymentScreen })));
const TrackOrderScreen = lazy(() => import('../mobile/screens/TrackOrderScreen').then(m => ({ default: m.TrackOrderScreen })));

const TailoringScreen = lazy(() => import('../mobile/screens/TailoringScreen').then(m => ({ default: m.TailoringScreen })));
const ShopScreen = lazy(() => import('../mobile/screens/ShopScreen').then(m => ({ default: m.ShopScreen })));
const ShopCategoryScreen = lazy(() => import('../mobile/screens/ShopCategoryScreen').then(m => ({ default: m.ShopCategoryScreen })));
const ProductScreen = lazy(() => import('../mobile/screens/ProductScreen').then(m => ({ default: m.ProductScreen })));
const CartScreen = lazy(() => import('../mobile/screens/CartScreen').then(m => ({ default: m.CartScreen })));
const CheckoutScreen = lazy(() => import('../mobile/screens/CheckoutScreen').then(m => ({ default: m.CheckoutScreen })));
const ShopOrderScreen = lazy(() => import('../mobile/screens/ShopOrderScreen').then(m => ({ default: m.ShopOrderScreen })));
const NotificationsScreen = lazy(() => import('../mobile/screens/NotificationsScreen').then(m => ({ default: m.NotificationsScreen })));
const SavedScreen = lazy(() => import('../mobile/screens/SavedScreen').then(m => ({ default: m.SavedScreen })));
const SearchScreen = lazy(() => import('../mobile/screens/SearchScreen').then(m => ({ default: m.SearchScreen })));

/** "Track Order" in the nav → the most relevant active order. */
function TrackLatest() {
  const { spotlight } = useOrders();
  return <Navigate to={spotlight ? paths.track(spotlight.id) : paths.account('orders')} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path={ROUTES.HOME} element={<Adaptive desktop={Home} mobile={HomeScreen} />} />
        <Route path={ROUTES.BOUTIQUES} element={<Adaptive desktop={Boutiques} mobile={BoutiquesScreen} />} />
        <Route path={ROUTES.BOUTIQUE} element={<Adaptive desktop={BoutiqueDetail} mobile={BoutiqueDetailScreen} />} />
        <Route path={ROUTES.FESTIVE} element={<Adaptive desktop={Festive} mobile={FestiveScreen} />} />
        <Route path={ROUTES.LOGIN} element={<Adaptive desktop={Login} mobile={LoginScreen} />} />
        <Route path={ROUTES.LOGOUT} element={<Logout />} />
        <Route path={ROUTES.TAILORING} element={<Adaptive desktop={Tailoring} mobile={TailoringScreen} />} />
        <Route path={ROUTES.SHOP} element={<Adaptive desktop={Shop} mobile={ShopScreen} />} />
        <Route path={ROUTES.SHOP_CATEGORY} element={<Adaptive desktop={ShopCategory} mobile={ShopCategoryScreen} />} />
        <Route path={ROUTES.PRODUCT} element={<Adaptive desktop={Product} mobile={ProductScreen} />} />
        <Route path={ROUTES.CART} element={<Adaptive desktop={Cart} mobile={CartScreen} />} />
        <Route path={ROUTES.SEARCH} element={<Adaptive desktop={Search} mobile={SearchScreen} />} />
        <Route path={ROUTES.SAVED} element={<Adaptive desktop={Saved} mobile={SavedScreen} />} />

        <Route element={<RequireAuth />}>
          <Route path={ROUTES.BOOK} element={<Adaptive desktop={BookingFlow} mobile={BookScreen} />} />
          <Route path={ROUTES.BOOK_REVIEW} element={<Adaptive desktop={BookReview} mobile={BookReviewScreen} />} />
          <Route path={ROUTES.ORDER_CONFIRMED} element={<Adaptive desktop={OrderConfirmed} mobile={BookingConfirmedScreen} />} />
          <Route path={ROUTES.PAY} element={<Adaptive desktop={Payment} mobile={PaymentScreen} />} />
          <Route path={ROUTES.DELIVERED} element={<Adaptive desktop={OrderDelivered} mobile={DeliveredScreen} />} />
          <Route path={ROUTES.TRACK} element={<Adaptive desktop={TrackOrder} mobile={TrackOrderScreen} />} />
          <Route path={ROUTES.TRACK_LATEST} element={<TrackLatest />} />
          <Route path={ROUTES.CHECKOUT} element={<Adaptive desktop={Checkout} mobile={CheckoutScreen} />} />
          <Route path={ROUTES.SHOP_ORDER} element={<Adaptive desktop={ShopOrder} mobile={ShopOrderScreen} />} />
          <Route path={ROUTES.NOTIFICATIONS} element={<Adaptive desktop={Notifications} mobile={NotificationsScreen} />} />
          <Route path={ROUTES.ACCOUNT} element={<Adaptive desktop={Account} mobile={AccountScreen} />} />
          <Route path={ROUTES.ACCOUNT_SECTION} element={<Adaptive desktop={Account} mobile={AccountScreen} />} />
        </Route>

        <Route path={ROUTES.NOT_FOUND} element={<Adaptive desktop={NotFound} mobile={NotFoundScreen} />} />
      </Route>
    </Routes>
  );
}
