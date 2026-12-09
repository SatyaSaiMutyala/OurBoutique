import { Box } from '@mui/material';
import { Button } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { paths } from '../../../constants/routes';
import { colors, fonts } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { firstName } from '../utils/copy';
import { PLUM_BANNER } from './ActionBanner';
import { Confetti } from './Confetti';
import { ScratchCard } from './ScratchCard';

function SuccessCheck() {
  return (
    <div style={{ position: 'relative', width: 90, height: 90, flexShrink: 0 }}>
      <span className="ring" style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: colors.white }} />
      <span className="ring2" style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: colors.white }} />
      <div
        className="pop"
        style={{
          position: 'relative',
          width: 90,
          height: 90,
          borderRadius: '50%',
          background: colors.white,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 12px 28px rgba(228,90,132,0.35)',
        }}
      >
        <svg width="45" height="45" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path className="draw" d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>
    </div>
  );
}

type Props = {
  order: Order;
  userName: string;
  /** Customer flagged "Needs small alteration" just now. */
  needsAlteration: boolean;
};

/** Thank-you hero (design 07 style): confetti, animated check, rating recap, scratch card. */
export function DeliverySuccess({ order, userName, needsAlteration }: Props) {
  const tailor = firstName(order.tailor.name);
  return (
    <Box component="section" sx={{ position: 'relative', background: PLUM_BANNER, color: colors.white, overflow: 'hidden', mt: '18px' }}>
      <Confetti />
      <Box className="wrap" sx={{ position: 'relative', py: { xs: 5, md: 7.5 } }}>
        <GridContainer spacing={{ xs: 4, md: 5 }} sx={{ alignItems: 'center' }}>
          <GridItem size={{ xs: 12, md: 7 }} sx={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 }}>
            <SuccessCheck />
            <Box
              component="h1"
              className="fu d2"
              sx={{ m: '8px 0 0 0', fontFamily: fonts.heading, fontSize: { xs: 34, sm: 40, lg: 48 }, fontWeight: 600, lineHeight: 1.15 }}
            >
              Thanks, {userName}!
            </Box>
            <Box component="p" className="fu d3" sx={{ m: 0, fontSize: { xs: 16, sm: 18 }, opacity: 0.9, lineHeight: 1.6 }}>
              Order <b>#{order.id}</b> is delivered
              {order.rating ? (
                <>
                  {' '}
                  · you rated {tailor} <b>{order.rating}★</b>
                </>
              ) : null}
              .{' '}
              {needsAlteration
                ? `We’ve told ${tailor} — they’ll call you to pick it up for a free alteration within 7 days.`
                : 'Enjoy your outfit — free alterations within 7 days if you need any.'}
            </Box>
            <div className="fu d4" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Button variant="pink" to={paths.account('orders')} endIcon="chevronRight" style={{ height: 52 }}>
                Back to my orders
              </Button>
              <Button variant="ghostLight" to={paths.boutique(order.boutiqueId)} style={{ height: 52 }}>
                Book again
              </Button>
            </div>
          </GridItem>
          <GridItem size={{ xs: 12, md: 5 }} sx={{ minWidth: 0 }}>
            <ScratchCard orderId={order.id} />
          </GridItem>
        </GridContainer>
      </Box>
    </Box>
  );
}
