import { Box } from '@mui/material';
import { Button, Icon, type ButtonVariant, type IconName } from '../../../components/common';
import { paths } from '../../../constants/routes';
import { brand, colors, fonts } from '../../../theme/tokens';
import { findBoutique } from '../../../data/boutiques';
import type { CustomerStage, Order } from '../../../types/models';
import { formatINR } from '../../../utils/format';
import { ADVANCE_PCT } from '../../../contract';
import { customerStage, orderSplit, workProgress, workProgressLabel } from '../../../utils/orders';
import { firstName, itemPhrase, telHref } from '../utils/copy';

type Tone = { bg: string; border: string; icon: IconName; iconColor: string; motion: string };

/** Out for delivery is the design's banner; the other stages reuse it with their own tint and icon. */
const TONES: Record<CustomerStage, Tone> = {
  requested: { bg: colors.amberTint, border: brand.cardBorder, icon: 'clock', iconColor: colors.amberText, motion: 'bob' },
  visitScheduled: { bg: brand.lavenderCard, border: brand.cardBorder, icon: 'home', iconColor: brand.plum, motion: 'bob' },
  paymentDue: { bg: brand.heroPink, border: colors.pink200, icon: 'wallet', iconColor: brand.magenta, motion: 'shake' },
  stitching: { bg: brand.promoLavender, border: brand.cardBorder, icon: 'scissors', iconColor: brand.plum, motion: 'bob' },
  outForDelivery: { bg: brand.heroPeach, border: brand.cardBorder, icon: 'truck', iconColor: brand.magenta, motion: 'drive' },
  delivered: { bg: colors.successTint, border: brand.cardBorder, icon: 'check', iconColor: colors.success, motion: 'pop' },
  cancelled: { bg: colors.tintDisabled, border: brand.cardBorder, icon: 'close', iconColor: colors.textMuted, motion: 'pop' },
};

type HeroAction = {
  label: string;
  variant: ButtonVariant;
  icon: IconName;
  to?: string;
  href?: string;
  onClick?: () => void;
};

type HeroCopy = { title: string; text: string; action?: HeroAction };

function heroCopy(o: Order, onChat: () => void): HeroCopy {
  const tailor = firstName(o.tailor.name);
  const boutiqueName = findBoutique(o.boutiqueId)?.name ?? 'the boutique';
  switch (customerStage(o)) {
    case 'requested':
      return {
        title: `Waiting for ${boutiqueName} to accept`,
        text: `Usually under 15 minutes · your visit ${o.visit.date}, ${o.visit.time} is held for you`,
      };
    case 'visitScheduled':
      return {
        title: `Tailor visits ${o.visit.date} at ${o.visit.time}`,
        text: `Share visit code ${o.visit.code} only with ${tailor}`,
        action: { label: `Call ${tailor}`, variant: 'outline', icon: 'phone', href: telHref(o.tailor.phone) },
      };
    case 'paymentDue': {
      const { advance, balance } = orderSplit(o);
      return {
        title: `Measurements done — pay ${formatINR(advance)}`,
        text: `${tailor} confirmed your final bill. Pay ${ADVANCE_PCT}% now and stitching starts; ${formatINR(balance)} at delivery.`,
        action: { label: `Pay ${formatINR(advance)}`, variant: 'purple', icon: 'arrowRight', to: paths.pay(o.id) },
      };
    }
    case 'stitching': {
      const progress = workProgress(o);
      return {
        title: 'Stitching in progress',
        text: [
          progress && workProgressLabel(progress),
          `Ready by ${o.readyBy ?? 'soon'}`,
          `${tailor} will update you when it’s packed`,
        ]
          .filter(Boolean)
          .join(' · '),
        action: { label: `Chat with ${tailor}`, variant: 'outline', icon: 'messageCircle', onClick: onChat },
      };
    }
    case 'outForDelivery': {
      const agent = o.deliveryAgent;
      return {
        title: agent ? `Arriving in ~${agent.etaMins} minutes` : 'Out for delivery',
        text: `${agent?.name ?? 'Our delivery partner'} is bringing ${itemPhrase(o)} · ${
          o.balance
            ? o.balance.method === 'cash'
              ? `keep ${formatINR(orderSplit(o).balance)} cash ready`
              : 'balance paid'
            : `pay the ${formatINR(orderSplit(o).balance)} balance online or in cash`
        }`,
        action: agent
          ? { label: `Call ${agent.name}`, variant: 'outline', icon: 'phone', href: telHref(agent.phone) }
          : undefined,
      };
    }
    case 'delivered':
      return {
        title: `Delivered on ${o.deliveredOn ?? 'time'}`,
        text: o.rating ? `Rated ${o.rating}★ — thank you!` : 'How did it fit? Your rating helps other customers.',
        action: o.rating
          ? undefined
          : { label: 'Rate your tailor', variant: 'primary', icon: 'star', to: paths.delivered(o.id) },
      };
    case 'cancelled':
      return {
        title: o.status === 'rejected' ? `${boutiqueName} couldn’t take this booking` : 'Booking cancelled',
        text: 'Nothing was charged.',
        action: { label: 'Book again', variant: 'primary', icon: 'arrowRight', to: paths.boutiqueServices(o.boutiqueId) },
      };
  }
}

/** Stage banner at the top of the Track page (design: "Arriving in ~20 minutes"). */
export function StatusHero({ order, onChat }: { order: Order; onChat: () => void }) {
  const tone = TONES[customerStage(order)];
  const { title, text, action } = heroCopy(order, onChat);
  const progress = workProgress(order);
  return (
    <Box
      className="fu"
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: { xs: 2, sm: 2.5 },
        p: { xs: 2.25, sm: 3 },
        borderRadius: '18px',
        background: tone.bg,
        border: `1px solid ${tone.border}`,
        boxShadow: brand.cardShadow,
      }}
    >
      <span
        className={tone.motion}
        style={{
          width: 64,
          height: 64,
          borderRadius: 18,
          background: colors.white,
          border: `1px solid ${brand.cardBorder}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon name={tone.icon} size={34} color={tone.iconColor} strokeWidth={1.8} />
      </span>
      <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
        <Box
          component="h1"
          sx={{ m: 0, fontFamily: fonts.heading, fontWeight: 700, fontSize: { xs: 22, sm: 28 }, lineHeight: 1.3, color: brand.heading }}
        >
          {title}
        </Box>
        <div style={{ fontSize: 15, color: colors.textBody }}>{text}</div>
        {progress && (
          <Box
            role="progressbar"
            aria-label="Stitching progress"
            aria-valuenow={progress.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            sx={{ mt: 1.25, height: 8, maxWidth: 360, borderRadius: 99, background: colors.white, overflow: 'hidden' }}
          >
            <span
              className="hfill"
              style={{ display: 'block', height: '100%', width: `${progress.progress}%`, borderRadius: 99, background: brand.plum }}
            />
          </Box>
        )}
      </Box>
      {action && (
        <Button
          variant={action.variant}
          size="md"
          to={action.to}
          href={action.href}
          onClick={action.onClick}
          endIcon={action.icon}
        >
          {action.label}
        </Button>
      )}
    </Box>
  );
}
