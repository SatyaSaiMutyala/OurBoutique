import { Link } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { paths } from '../../../constants/routes';
import { v2Images } from '../../../mobile/assetsV2';
import { brand, colors } from '../../../theme/tokens';

const ACTIONS = [
  { title: 'Book Tailor', sub: 'Doorstep service — we measure at home', icon: v2Images.icons.sewing, to: paths.tailoring },
  { title: 'Shop Dresses', sub: 'Ready-made from top boutiques', icon: v2Images.icons.dress, to: paths.shop },
  { title: 'Find Boutiques', sub: 'Trusted partners near you', icon: v2Images.icons.store, to: paths.boutiques },
] as const;

/** The three action cards of design 01 at desktop scale: glyph · title · line · arrow disc. */
export function HomeActionCards() {
  return (
    <nav aria-label="Quick actions" style={{ marginTop: 24 }}>
      <GridContainer spacing={2.5}>
        {ACTIONS.map((a, i) => (
          <GridItem key={a.title} size={{ xs: 12, sm: 4 }}>
            <Link
              to={a.to}
              aria-label={`${a.title} — ${a.sub}`}
              className={`card-h fu d${i + 1}`}
              style={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                padding: '22px 22px 22px 20px',
                boxSizing: 'border-box',
                borderRadius: 20,
                background: brand.lavenderCard,
                border: `1px solid ${brand.cardBorder}`,
                boxShadow: brand.cardShadow,
                color: colors.text,
                textDecoration: 'none',
              }}
            >
              <span
                aria-hidden
                style={{
                  width: 72,
                  height: 72,
                  flex: '0 0 72px',
                  borderRadius: 18,
                  background: brand.chipTile,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img src={a.icon} alt="" style={{ width: 48, height: 44, objectFit: 'contain', mixBlendMode: 'multiply' }} />
              </span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 19, fontWeight: 700, color: brand.heading, letterSpacing: -0.2 }}>{a.title}</span>
                <span style={{ display: 'block', marginTop: 3, fontSize: 14.5, lineHeight: 1.4, color: colors.textMuted }}>{a.sub}</span>
              </span>
              <span
                aria-hidden
                style={{
                  width: 38,
                  height: 38,
                  flex: '0 0 38px',
                  borderRadius: 19,
                  background: '#F0E4F3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="arrowRight" size={18} color={brand.heading} strokeWidth={2.2} />
              </span>
            </Link>
          </GridItem>
        ))}
      </GridContainer>
    </nav>
  );
}
