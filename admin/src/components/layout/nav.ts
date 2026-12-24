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
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';
import WebRoundedIcon from '@mui/icons-material/WebRounded';
import type { SvgIconComponent } from '@mui/icons-material';
import type { RootState } from '../../store';

export type NavItem = {
  to: string;
  label: string;
  icon: SvgIconComponent;
  /** Count of things waiting for the admin (shown as a badge). */
  badge?: (s: RootState) => number;
};

export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  { title: 'Overview', items: [{ to: '/', label: 'Dashboard', icon: DashboardRoundedIcon }] },
  {
    title: 'People',
    items: [
      { to: '/customers', label: 'Customers', icon: PeopleAltRoundedIcon },
      { to: '/boutiques', label: 'Boutiques', icon: StorefrontRoundedIcon, badge: s => s.boutiques.filter(b => b.status === 'pending').length },
      { to: '/delivery-partners', label: 'Delivery partners', icon: LocalShippingRoundedIcon },
    ],
  },
  {
    title: 'Tailoring',
    items: [
      { to: '/services', label: 'Services & designs', icon: DesignServicesRoundedIcon },
      { to: '/orders', label: 'Tailoring orders', icon: ContentCutRoundedIcon, badge: s => s.orders.filter(o => o.status === 'request').length },
    ],
  },
  {
    title: 'Ready-made dresses',
    items: [
      { to: '/dresses', label: 'Dresses', icon: CheckroomRoundedIcon, badge: s => s.dresses.items.filter(d => d.status === 'pending').length },
      { to: '/dress-orders', label: 'Dress orders', icon: ShoppingBagRoundedIcon, badge: s => s.dresses.orders.filter(o => o.status === 'placed' || o.status === 'packed').length },
    ],
  },
  {
    title: 'Money',
    items: [{ to: '/money', label: 'Money & withdrawals', icon: AccountBalanceWalletRoundedIcon, badge: s => s.money.withdrawals.filter(w => w.status === 'requested').length }],
  },
  {
    title: 'Customers see',
    items: [
      { to: '/offers', label: 'Offers & rewards', icon: LocalOfferRoundedIcon },
      { to: '/content', label: 'App content', icon: WebRoundedIcon },
      { to: '/reviews', label: 'Reviews', icon: ReviewsRoundedIcon },
      { to: '/notifications', label: 'Send notification', icon: CampaignRoundedIcon },
    ],
  },
  {
    title: 'System',
    items: [
      { to: '/settings', label: 'Settings', icon: SettingsRoundedIcon },
      { to: '/admins', label: 'Admin users', icon: AdminPanelSettingsRoundedIcon },
    ],
  },
];
