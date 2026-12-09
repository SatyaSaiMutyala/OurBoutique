import { Box } from '@mui/material';
import { images } from '../../../assets/images';
import { Button, Icon } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { paths } from '../../../constants/routes';
import { colors, fonts } from '../../../theme/tokens';
import type { Order } from '../../../types/models';
import { customerStage } from '../../../utils/orders';
import { Confetti } from './Confetti';

const HERO_GRADIENT = `linear-gradient(160deg,${colors.primaryBright} 0%,${colors.primaryDeep} 70%,${colors.wine} 100%)`;

type Props = {
  order: Order;
  boutiqueName: string;
  userName: string;
  onDownloadReceipt: () => void;
  onCopyCode: () => void;
};

/**
 * Celebration hero: confetti · popping ✓ with rings · headline · actions · photo with the visit code.
 * While the boutique hasn't accepted yet the headline says the request was sent; it switches to
 * "Booking confirmed" as soon as the order is accepted.
 */
export function ConfirmedHero({ order, boutiqueName, userName, onDownloadReceipt, onCopyCode }: Props) {
  const tailorFirstName = order.tailor.name.split(' ')[0];
  const stage = customerStage(order);
  const headline =
    stage === 'requested'
      ? `Booking request sent, ${userName}!`
      : stage === 'cancelled'
        ? 'Booking cancelled'
        : `Booking confirmed, ${userName}!`;
  return (
    <Box component="section" sx={{ position: 'relative', background: HERO_GRADIENT, color: colors.white, overflow: 'hidden' }}>
      <Confetti />
      <Box className="wrap" sx={{ position: 'relative', pt: { xs: 5, md: 7.5 }, pb: { xs: 5, md: 7.5 } }}>
        <GridContainer spacing={5} sx={{ alignItems: 'center' }}>
          <GridItem size={{ xs: 12, md: 7, lg: 6 }} sx={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 }}>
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
                <svg width="45" height="45" viewBox="0 0 24 24" fill="none" stroke={colors.primary} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path className="draw" d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </div>
            </div>
            <Box
              component="h1"
              className="fu d2"
              sx={{ m: '8px 0 0', fontFamily: fonts.heading, fontSize: { xs: 32, sm: 40, lg: 48 }, fontWeight: 600, lineHeight: 1.2 }}
            >
              {headline}
            </Box>
            <Box component="p" className="fu d3" sx={{ m: 0, fontSize: { xs: 16, sm: 18 }, opacity: 0.9, lineHeight: 1.6 }}>
              {stage === 'cancelled' ? (
                <>
                  Order <b>#{order.id}</b> · Nothing was charged.
                </>
              ) : (
                <>
                  Order <b>#{order.id}</b> · Free booking — pay after measurements. {tailorFirstName} from {boutiqueName}{' '}
                  will visit you on{' '}
                  <b>
                    {order.visit.date} at {order.visit.time}
                  </b>
                  .
                </>
              )}
            </Box>
            {stage === 'requested' && (
              <Box
                component="p"
                role="status"
                className="fu d3"
                sx={{ m: 0, display: 'flex', alignItems: 'center', gap: 1, fontSize: { xs: 15, sm: 16 }, fontWeight: 600 }}
              >
                <Icon name="clock" size={18} color={colors.white} />
                Waiting for {boutiqueName} to accept — usually under 15 minutes.
              </Box>
            )}
            <div className="fu d4" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Button variant="pink" size="md" to={paths.track(order.id)} endIcon="chevronRight" style={{ height: 52 }}>
                Track order
              </Button>
              <Button variant="ghostLight" size="md" onClick={onDownloadReceipt} endIcon="download" style={{ height: 52 }}>
                Download receipt
              </Button>
            </div>
          </GridItem>

          <GridItem size={{ xs: 12, md: 5, lg: 6 }} className="fu d3" sx={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{ position: 'relative', width: 300, maxWidth: '100%' }}>
              <Box
                component="img"
                src={images.looks.pinkChikankari}
                alt="Happy customer"
                sx={{
                  display: 'block',
                  width: '100%',
                  height: { xs: 340, sm: 380 },
                  borderRadius: '160px 160px 26px 26px',
                  objectFit: 'cover',
                  objectPosition: 'top',
                  border: '8px solid rgba(255,255,255,0.25)',
                }}
              />
              <Box
                className="float"
                sx={{
                  position: 'absolute',
                  left: { xs: -8, sm: -60 },
                  bottom: 30,
                  p: '16px 18px',
                  borderRadius: '18px',
                  background: colors.white,
                  color: colors.text,
                  boxShadow: '0 18px 40px rgba(0,0,0,0.25)',
                }}
              >
                <div style={{ fontSize: 12, color: colors.textMuted }}>Your visit code</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <b style={{ fontSize: 28, letterSpacing: 5, color: colors.primaryDeep }}>{order.visit.code}</b>
                  <button
                    type="button"
                    onClick={onCopyCode}
                    aria-label="Copy visit code"
                    className="press"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      border: 'none',
                      background: colors.tintPink,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    <Icon name="copy" size={16} />
                  </button>
                </div>
                <div style={{ fontSize: 11.5, color: colors.textMuted }}>Share only with your tailor</div>
              </Box>
            </div>
          </GridItem>
        </GridContainer>
      </Box>
    </Box>
  );
}
