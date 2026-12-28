import { Link } from 'react-router-dom';
import { Icon } from '../../components/common/Icon';
import { paths } from '../../constants/routes';
import { api } from '../../services/api/api';
import { useAuth } from '../../store';
import { brand, colors } from '../../theme/tokens';

/**
 * Bell with the unread count (signed in only), next to the bag in both headers. The count is loaded by
 * AccountSync (after login, on coming back to the tab, or on another page when 30 s old) — read here
 * from the cache, no call of its own.
 */
export function BellLink({ size = 27, color = brand.heading }: { size?: number; color?: string }) {
  const { signedIn } = useAuth();
  const unread = api.endpoints.unreadNotifications.useQueryState(undefined, { skip: !signedIn }).data?.unread ?? 0;
  if (!signedIn) return null;
  return (
    <Link
      to={paths.notifications}
      aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
      className="press"
      style={{ position: 'relative', display: 'inline-flex', padding: 6, color }}
    >
      <Icon name="bell" size={size} color={color} strokeWidth={1.8} />
      {unread > 0 && (
        <span
          data-testid="bell-badge"
          style={{
            position: 'absolute',
            top: -1,
            right: -3,
            minWidth: 19,
            height: 19,
            padding: '0 5px',
            boxSizing: 'border-box',
            borderRadius: 10,
            background: brand.badge,
            color: colors.white,
            fontSize: 11.5,
            fontWeight: 700,
            lineHeight: '16px',
            textAlign: 'center',
            border: `1.5px solid ${colors.white}`,
          }}
        >
          {unread > 99 ? '99+' : unread}
        </span>
      )}
    </Link>
  );
}
