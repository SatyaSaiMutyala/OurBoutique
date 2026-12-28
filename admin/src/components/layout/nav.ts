import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import CheckroomRoundedIcon from '@mui/icons-material/CheckroomRounded';
import ContentCutRoundedIcon from '@mui/icons-material/ContentCutRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import DesignServicesRoundedIcon from '@mui/icons-material/DesignServicesRounded';
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import ReviewsRoundedIcon from '@mui/icons-material/ReviewsRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import ShoppingBagRoundedIcon from '@mui/icons-material/ShoppingBagRounded';
import TravelExploreRoundedIcon from '@mui/icons-material/TravelExploreRounded';
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';
import WebRoundedIcon from '@mui/icons-material/WebRounded';
import type { SvgIconComponent } from '@mui/icons-material';
import { api } from '../../api';
import type { AdminModule } from '../../contract';
import type { RootState } from '../../store';

export type NavItem = {
  to: string;
  label: string;
  icon: SvgIconComponent;
  /** Count of things waiting for the admin (shown as a badge). */
  badge?: (s: RootState) => number;
  /** Hidden when this says no (a switched-off feature). */
  show?: (s: RootState) => boolean;
  /** Hidden from an admin with None on this module (contract/adminAccess.ts). */
  module?: AdminModule;
};

export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  { title: 'Overview', items: [{ to: '/', label: 'Dashboard', icon: DashboardRoundedIcon }] },
  {
    title: 'People',
    items: [
      { to: '/customers', label: 'Customers', icon: PeopleAltRoundedIcon, module: 'customers' },
      { to: '/boutiques', label: 'Boutiques', icon: StorefrontRoundedIcon, module: 'boutiques', badge: s => api.endpoints.pendingBoutiques.select()(s).data?.pending ?? 0 },
      { to: '/delivery-partners', label: 'Delivery partners', icon: LocalShippingRoundedIcon, module: 'deliveryPartners', show: s => s.settings.deliveryPartners },
    ],
  },
  {
    title: 'Tailoring',
    items: [
      { to: '/services', label: 'Services & designs', icon: DesignServicesRoundedIcon, module: 'services' },
      { to: '/orders', label: 'Tailoring orders', icon: ContentCutRoundedIcon, module: 'orders', badge: s => api.endpoints.openOrders.select()(s).data?.requests ?? 0 },
    ],
  },
  {
    title: 'Ready-made dresses',
    items: [
      { to: '/dresses', label: 'Dresses', icon: CheckroomRoundedIcon, module: 'dresses', badge: s => api.endpoints.dressCounts.select()(s).data?.pending ?? 0 },
      { to: '/dress-orders', label: 'Dress orders', icon: ShoppingBagRoundedIcon, module: 'dressOrders', badge: s => { const c = api.endpoints.dressCounts.select()(s).data; return (c?.toPack ?? 0) + (c?.toPickUp ?? 0); } },
    ],
  },
  {
    title: 'Money',
    items: [{ to: '/money', label: 'Money & withdrawals', icon: AccountBalanceWalletRoundedIcon, module: 'money', badge: s => api.endpoints.moneySummary.select()(s).data?.withdrawalsToPayCount ?? 0 }],
  },
  {
    title: 'Customers see',
    items: [
      { to: '/offers', label: 'Offers & rewards', icon: LocalOfferRoundedIcon, module: 'offers' },
      { to: '/content', label: 'App content', icon: WebRoundedIcon, module: 'content' },
      { to: '/reviews', label: 'Reviews', icon: ReviewsRoundedIcon, module: 'reviews' },
      { to: '/notifications', label: 'Send notification', icon: CampaignRoundedIcon, module: 'notifications' },
      { to: '/seo', label: 'SEO', icon: TravelExploreRoundedIcon, module: 'seo' },
    ],
  },
  {
    title: 'System',
    items: [
      { to: '/settings', label: 'Settings', icon: SettingsRoundedIcon, module: 'settings' },
      { to: '/admins', label: 'Admin users', icon: AdminPanelSettingsRoundedIcon, module: 'admins' },
    ],
  },
];
