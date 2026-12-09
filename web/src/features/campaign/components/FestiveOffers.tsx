import { Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { useSnackbar } from '../../../components/feedback';
import { GridContainer, GridItem } from '../../../components/layout';
import { festiveOffers, type FestiveOffer } from '../../../data/campaign';
import { useBooking } from '../../../store';
import { colors, fonts } from '../../../theme/tokens';
import { SectionTitle } from '../../home/components/SectionTitle';

function OfferCard({ offer: o, delay }: { offer: FestiveOffer; delay: number }) {
  const { patch } = useBooking();
  const { showSuccess } = useSnackbar();
  return (
    <div
      className={`card-h fu d${delay}`}
      style={{
        height: '100%',
        display: 'flex',
        borderRadius: 22,
        overflow: 'hidden',
        background: colors.white,
        border: `1px solid ${colors.border}`,
      }}
    >
      <img
        src={o.image}
        alt=""
        style={{ width: '40%', minHeight: 200, objectFit: 'cover', objectPosition: 'top', display: 'block' }}
      />
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          p: { xs: 2.25, sm: 2.75 },
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          borderLeft: `2px dashed ${colors.border}`,
        }}
      >
        <h3 style={{ margin: 0, fontFamily: fonts.heading, fontSize: 26, fontWeight: 700, color: colors.primaryDeep }}>
          {o.title}
        </h3>
        <span style={{ fontSize: 14.5, color: colors.textBody }}>{o.text}</span>
        <span
          style={{
            alignSelf: 'flex-start',
            padding: '6px 12px',
            borderRadius: 8,
            border: `1.5px dashed ${colors.accent}`,
            fontWeight: 700,
            letterSpacing: 1,
            fontSize: 13,
            color: colors.accentDeep,
          }}
        >
          {o.code}
        </span>
        <Link
          to={o.to}
          onClick={() => {
            patch({ couponCode: o.code });
            showSuccess(`${o.code} saved — it will be applied at checkout`);
          }}
          style={{ marginTop: 'auto', fontWeight: 700 }}
          aria-label={`Apply ${o.code} and book`}
        >
          Apply &amp; book →
        </Link>
      </Box>
    </div>
  );
}

/** "FESTIVE OFFERS · Celebrate with these deals" — 3 coupon cards (3 · 2 · 1 across). */
export function FestiveOffers() {
  return (
    <Box
      component="section"
      aria-labelledby="festive-offers"
      className="wrap"
      sx={{ pt: { xs: 7, md: 10 }, display: 'flex', flexDirection: 'column', gap: { xs: 3.5, md: 4.5 } }}
    >
      <SectionTitle id="festive-offers" eyebrow="FESTIVE OFFERS" title="Celebrate with these deals" />
      <GridContainer spacing={2.5}>
        {festiveOffers.map((o, i) => (
          <GridItem key={o.code} size={{ xs: 12, md: 6, lg: 4 }}>
            <OfferCard offer={o} delay={i + 1} />
          </GridItem>
        ))}
      </GridContainer>
    </Box>
  );
}
