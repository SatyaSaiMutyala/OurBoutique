import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import type { Address } from '../../../../types/models';
import { AppHeader, AppText, IconButton } from '../../../components';
import { app } from '../../../theme';

export type HomeHeaderProps = {
  title: string;
  avatar: string;
  address: Address;
  /** Bell → most relevant order (null hides the dot). */
  notificationsTo: string | null;
  onLocationPress: () => void;
  onNotificationsPress: () => void;
  onHelpPress: () => void;
  onVoicePress: () => void;
};

/** Home gradient header: avatar · location picker · bell/help, then the search bar. No back button. */
export function HomeHeader({
  title,
  avatar,
  address,
  notificationsTo,
  onLocationPress,
  onNotificationsPress,
  onHelpPress,
  onVoicePress,
}: HomeHeaderProps) {
  return (
    <AppHeader
      showBack={false}
      titleRow={
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px 12px' }}>
          {/* Visually hidden page title — the app's Home has no visible title. */}
          <h1 style={visuallyHidden}>{title}</h1>
          <Link to={paths.account()} aria-label="Account" className="press" style={{ display: 'block', borderRadius: '50%' }}>
            <img
              src={avatar}
              alt=""
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                objectFit: 'cover',
                display: 'block',
                background: app.colors.tintPink,
                border: '2px solid rgba(255,255,255,0.7)',
                boxSizing: 'border-box',
              }}
            />
          </Link>
          <button
            type="button"
            onClick={onLocationPress}
            aria-label={`Location ${address.area}`}
            style={{
              flex: 1,
              minWidth: 0,
              background: 'none',
              border: 'none',
              padding: 0,
              textAlign: 'left',
              cursor: 'pointer',
              color: 'inherit',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <AppText as="span" size={16} weight="bold" color="white" lines={1}>
                {address.area}
              </AppText>
              <Icon name="chevronDown" size={16} color="white" strokeWidth={2.4} />
            </span>
            <AppText as="span" size={12} color="rgba(255,255,255,0.8)" style={{ display: 'block' }}>
              {address.city} {address.pincode}
            </AppText>
          </button>
          {notificationsTo ? (
            <IconButton icon="bell" label="Notifications" dot to={notificationsTo} />
          ) : (
            <IconButton icon="bell" label="Notifications" onClick={onNotificationsPress} />
          )}
          <IconButton icon="helpCircle" label="Help" onClick={onHelpPress} />
        </div>
      }
    >
      <div style={{ padding: '0 16px 14px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            height: 44,
            padding: '0 14px',
            borderRadius: 12,
            background: app.colors.white,
          }}
        >
          <Link
            to={paths.boutiques}
            aria-label="Search"
            style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 10, height: '100%', textDecoration: 'none' }}
          >
            <Icon name="search" size={18} color={app.colors.primary} strokeWidth={2} />
            <AppText as="span" size={14} color="textMuted" lines={1} style={{ flex: 1 }}>
              Search “maggam blouse” or boutiques
            </AppText>
          </Link>
          <button
            type="button"
            onClick={onVoicePress}
            aria-label="Voice search"
            className="press"
            style={{ background: 'none', border: 'none', padding: 8, margin: -8, cursor: 'pointer', display: 'flex' }}
          >
            <Icon name="mic" size={18} color={app.colors.primary} strokeWidth={2} />
          </button>
        </div>
      </div>
    </AppHeader>
  );
}

const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const;
