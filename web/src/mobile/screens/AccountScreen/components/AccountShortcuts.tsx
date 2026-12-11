import { Link } from 'react-router-dom';
import { AppText } from '../../../components';
import { app } from '../../../theme';
import { accountShortcuts } from './accountScreenData';
import { IconTile } from './IconTile';
import { fadeInUp } from './tokens';

/** Orders · Sizes · Saved · Rewards tile row. */
export function AccountShortcuts() {
  return (
    <nav aria-label="Shortcuts" style={{ background: app.colors.surface, padding: '16px 8px', display: 'flex' }}>
      {accountShortcuts.map((item, i) => (
        <Link
          key={item.key}
          to={item.to}
          className={`${fadeInUp(i + 1)} press`}
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 7,
            textDecoration: 'none',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          <IconTile icon={item.icon} size={50} radius={16} />
          <AppText as="span" size={12} weight="semibold" align="center" lineHeight={12 * 1.2}>
            {item.label}
          </AppText>
        </Link>
      ))}
    </nav>
  );
}
