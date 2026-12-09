import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { homePromos, type HomePromo } from '../../../data/home';
import { colors, fonts } from '../../../theme/tokens';

const imageMask = 'linear-gradient(90deg, transparent 0%, #000 30%)';

function PromoCard({ promo: p, delay }: { promo: HomePromo; delay: number }) {
  return (
    <Box
      component={Link}
      to={p.to}
      className={`card-h fu${delay ? ` d${delay}` : ''} shine`}
      sx={{
        position: 'relative',
        height: '100%',
        minHeight: { xs: 280, sm: 320 },
        borderRadius: '28px',
        overflow: 'hidden',
        background: p.bg,
        color: colors.white,
        display: 'flex',
        '&:hover': { color: colors.white },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          p: { xs: 3, sm: 4.25 },
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          maxWidth: '62%',
        }}
      >
        <span
          style={{
            alignSelf: 'flex-start',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '4px 9px',
            borderRadius: 20,
            background: p.badgeBg,
            color: p.badgeFg,
            fontSize: 12,
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          <Icon name={p.badgeIcon} size={14} color={p.badgeFg} strokeWidth={2.2} />
          {p.badge}
        </span>
        <b style={{ fontFamily: fonts.heading, fontSize: 'clamp(26px, 2.6vw, 34px)', lineHeight: 1.1, fontWeight: 600 }}>
          {p.title}
        </b>
        <span style={{ fontSize: 16, opacity: 0.92, lineHeight: 1.5 }}>{p.text}</span>
        <span
          style={{
            marginTop: 'auto',
            alignSelf: 'flex-start',
            padding: '12px 20px',
            borderRadius: 12,
            background: colors.white,
            color: p.ctaColor,
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          {p.cta}
        </span>
      </Box>
      <img
        src={p.image}
        alt={p.imageAlt}
        style={{
          position: 'absolute',
          right: 0,
          bottom: 0,
          height: '100%',
          width: '44%',
          objectFit: 'cover',
          WebkitMaskImage: imageMask,
          maskImage: imageMask,
        }}
      />
    </Box>
  );
}

/** Fastrack + Bridal & Festive promo cards (2 across from md). */
export function PromoCards() {
  return (
    <Box component="section" aria-label="Offers" className="wrap" sx={{ pt: { xs: 7, md: 10 } }}>
      <GridContainer spacing={3}>
        {homePromos.map((p, i) => (
          <GridItem key={p.title} size={{ xs: 12, md: 6 }}>
            <PromoCard promo={p} delay={i} />
          </GridItem>
        ))}
      </GridContainer>
    </Box>
  );
}
