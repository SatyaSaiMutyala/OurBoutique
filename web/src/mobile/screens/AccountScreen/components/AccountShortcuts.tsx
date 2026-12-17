import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { accountShortcuts } from './accountScreenData';
import { fadeInUp } from './tokens';

/** Orders · Measurements · Saved · Rewards: soft lavender / pink tiles with plum icons. */
export function AccountShortcuts() {
  return (
    <nav aria-label="Shortcuts" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
      {accountShortcuts.map((item, i) => (
        <Link
          key={item.key}
          to={item.to}
          className={`${fadeInUp(i + 1)} press`}
          style={{
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
            padding: '12px 4px 10px',
            borderRadius: 14,
            background: i % 2 === 0 ? app.brand.lavenderCard : app.brand.pinkCard,
            border: `1px solid ${app.brand.cardBorder}`,
            boxShadow: app.brand.cardShadow,
            textDecoration: 'none',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          <Icon name={item.icon} size={26} color={app.brand.plum} strokeWidth={1.8} />
          <AppText as="span" size={12.5} weight="semibold" color={app.brand.text} align="center" lines={1} style={{ maxWidth: '100%' }}>
            {item.label}
          </AppText>
        </Link>
      ))}
    </nav>
  );
}
