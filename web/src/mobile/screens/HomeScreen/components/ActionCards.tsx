import { Link } from 'react-router-dom';
import { Icon } from '../../../../components/common';
import { paths } from '../../../../constants/routes';
import { v2Images } from '../../../assetsV2';
import { app } from '../../../theme';
import { fadeInUp } from './anim';

type ActionKey = 'tailor' | 'shop' | 'boutiques';

const ACTIONS: { key: ActionKey; title: string; sub: string; icon: string; iconW: number; to: string }[] = [
  { key: 'tailor', title: 'Book Tailor', sub: 'Doorstep Service', icon: v2Images.icons.sewing, iconW: 40, to: paths.tailoring },
  { key: 'shop', title: 'Shop Dresses', sub: 'From Top Boutiques', icon: v2Images.icons.dress, iconW: 33, to: paths.shop },
  { key: 'boutiques', title: 'Find Boutiques', sub: 'Near You', icon: v2Images.icons.store, iconW: 35, to: paths.boutiques },
];

/** The three cards under the hero (design 01/03). `highlight` paints one pink (Shop Dresses on /shop). */
export function ActionCards({ highlight }: { highlight?: ActionKey }) {
  return (
    <nav aria-label="Quick actions" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, marginTop: 10 }}>
      {ACTIONS.map((a, i) => {
        const on = a.key === highlight;
        return (
          <Link
            key={a.key}
            to={a.to}
            aria-label={`${a.title} — ${a.sub}`}
            aria-current={on ? 'page' : undefined}
            className={`press ${fadeInUp(i + 1)}`}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'stretch',
              gap: 6,
              padding: '10px 7px 10px 10px',
              borderRadius: 14,
              background: on ? app.brand.pinkCard : app.brand.lavenderCard,
              border: `1px solid ${on ? '#F5C9DF' : app.brand.cardBorder}`,
              boxShadow: app.brand.cardShadow,
              textDecoration: 'none',
              color: app.brand.text,
              minWidth: 0,
            }}
          >
            <img
              src={a.icon}
              alt=""
              style={{ display: 'block', alignSelf: 'center', width: a.iconW, height: 33, objectFit: 'contain', mixBlendMode: 'multiply' }}
            />
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ flex: 1, minWidth: 0, fontFamily: app.fonts.sans }}>
                <span style={{ display: 'block', fontSize: 12.5, fontWeight: 600, lineHeight: 1.2, letterSpacing: -0.2 }}>{a.title}</span>
                <span style={{ display: 'block', fontSize: 10.5, color: app.brand.textMuted, lineHeight: 1.25, marginTop: 1 }}>{a.sub}</span>
              </span>
              <span
                aria-hidden
                style={{
                  width: 22,
                  height: 22,
                  flex: '0 0 22px',
                  borderRadius: 11,
                  background: on ? '#F8CFE3' : '#F0E4F3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="arrowRight" size={14} color={app.brand.text} strokeWidth={2.2} />
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
