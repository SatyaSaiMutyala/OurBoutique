import { ADVANCE_PCT } from '../../../contract';
import { Box } from '@mui/material';
import { Icon, type IconName } from '../../../components/common';
import { GridContainer, GridItem } from '../../../components/layout';
import { brand, colors } from '../../../theme/tokens';
import type { Order } from '../../../types/models';

type Tip = { icon: IconName; tint: string; tone: string; title: string; text: string };

const tipsFor = (order: Order): Tip[] => {
  const tailor = order.tailor.name.split(' ')[0];
  return [
    {
      icon: 'scroll',
      tint: colors.tintPink,
      tone: colors.primary,
      title: 'Keep your fabric ready',
      text: `Fabric for your ${order.item} (${order.people}) and any lining or latkans you want used.`,
    },
    {
      icon: 'shieldCheck',
      tint: colors.successTint,
      tone: colors.success,
      title: 'Check the visit code',
      text: `${tailor} will ask for ${order.visit.code} before taking measurements or fabric.`,
    },
    {
      icon: 'camera',
      tint: brand.lavenderCard,
      tone: brand.plum,
      title: 'See fabric photos',
      text: 'Photos and details appear on your order page right after pickup.',
    },
    {
      icon: 'messageCircle',
      tint: brand.lavenderCard,
      tone: brand.plum,
      title: 'Chat anytime',
      text: 'Message your tailor about design changes during stitching.',
    },
  ];
};

function TipIcon({ tip }: { tip: Tip }) {
  return (
    <span
      style={{
        width: 52,
        height: 52,
        borderRadius: 16,
        background: tip.tint,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Icon name={tip.icon} size={26} color={tip.tone} strokeWidth={1.8} />
    </span>
  );
}

const PAY_TIP: Tip = {
  icon: 'wallet',
  tint: colors.amberTint,
  tone: colors.amberText,
  title: `Pay ${ADVANCE_PCT}% after measurements`,
  text: `You’ll get a request for the ${ADVANCE_PCT}% advance once the tailor confirms the final bill; the rest is paid at delivery. Nothing was charged for booking.`,
};

const cardSx = {
  display: 'flex',
  gap: '12px',
  height: '100%',
  p: { xs: 2.5, sm: 3 },
  borderRadius: '18px',
  background: colors.white,
  border: `1px solid ${brand.cardBorder}`,
} as const;

/** "What happens next" tips under the hero (4 design cards + the pay-after-measurements tip). */
export function ConfirmedTips({ order }: { order: Order }) {
  return (
    <Box component="section" aria-label="What happens next" className="wrap" sx={{ pt: { xs: 4, md: 6.25 }, pb: 10 }}>
      <GridContainer spacing={2.5}>
        {tipsFor(order).map((tip, i) => (
          <GridItem key={tip.title} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Box className={`card-h fu d${i + 1}`} sx={{ ...cardSx, flexDirection: 'column' }}>
              <TipIcon tip={tip} />
              <b style={{ fontSize: 18 }}>{tip.title}</b>
              <span style={{ fontSize: 14.5, lineHeight: 1.55, color: colors.textBody }}>{tip.text}</span>
            </Box>
          </GridItem>
        ))}
        <GridItem size={12}>
          <Box className="card-h fu d5" sx={{ ...cardSx, flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'center' }, gap: '16px' }}>
            <TipIcon tip={PAY_TIP} />
            <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <b style={{ fontSize: 18 }}>{PAY_TIP.title}</b>
              <span style={{ fontSize: 14.5, lineHeight: 1.55, color: colors.textBody }}>{PAY_TIP.text}</span>
            </span>
          </Box>
        </GridItem>
      </GridContainer>
    </Box>
  );
}
