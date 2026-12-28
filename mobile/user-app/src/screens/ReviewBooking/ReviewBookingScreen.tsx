import { useState } from 'react';
import { Image, View } from 'react-native';
import { FadeIn, FadeInUp } from '../../components/animations';
import { BrandStepper, PillButton, TAILOR_STEPS } from '../../components/brand';
import { AppText, InfoBanner, Section } from '../../components/common';
import { ADVANCE_PCT } from '../../contract';
import { AppHeader, Screen, StickyFooter } from '../../components/layout';
import { KeyValueRow } from '../../components/orders';
import { getBoutique } from '../../data';
import { bookingIsFreeNote, deliverySpeeds, measuredAtVisitNote } from '../../data/booking';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { designLabel, referenceImage, useAccount, useBooking } from '../../store';
import { brand, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { CouponSection } from './components/CouponSection';
import { DetailRow } from './components/DetailRow';

/**
 * Last stop of the booking flow: items, design, visit, coupon and the estimate (no platform fee).
 * Booking is free — it is paid only after the tailor takes measurements at the home visit.
 */
export default function ReviewBookingScreen({ navigation }: RootStackScreenProps<'ReviewBooking'>) {
  const styles = useStyles();
  const { draft, summary, confirmBooking } = useBooking();
  const { visitAddress } = useAccount();
  const boutique = getBoutique(draft.boutiqueId);
  const speed = deliverySpeeds.find(d => d.id === draft.speed) ?? deliverySpeeds[0];
  const { quote, coupon } = summary;

  const [sending, setSending] = useState(false);
  const onConfirm = async () => {
    if (sending) return;
    setSending(true);
    const orderId = await confirmBooking();
    setSending(false);
    // The snackbar already says why it couldn't be booked.
    if (!orderId) return;
    // The booking is placed — the booking form leaves the stack (back from Confirmed goes Home).
    navigation.reset({ index: 1, routes: [{ name: Routes.MainTabs }, { name: Routes.BookingConfirmed, params: { orderId } }] });
  };

  return (
    <Screen
      gutter
      header={<AppHeader title="Review Booking" subtitle={`${boutique.name} · free booking`} />}
      footer={
        <StickyFooter caption={`Est. ${formatINR(quote.customerTotal)} · pay later`} value="Free">
          <PillButton title={sending ? 'Confirming…' : 'Confirm booking'} fullWidth size="lg" icon="check" onPress={onConfirm} />
        </StickyFooter>
      }
    >
      <FadeIn>
        <View style={styles.steps}>
          <BrandStepper steps={TAILOR_STEPS} active={2} />
        </View>
      </FadeIn>

      <Section
        title="Items"
        actionLabel="Edit"
        actionAccessibilityLabel="Edit items"
        onActionPress={() => navigation.popTo(Routes.BoutiqueDetail, { boutiqueId: boutique.id, tab: 'Services' })}
        first
      >
        {summary.lines.map(({ service, quantity, level, unit }) => (
          <View key={service.id} style={styles.item}>
            <Image source={service.image} style={styles.photo} resizeMode="cover" />
            <View style={styles.text}>
              <AppText size={15} weight="bold" color={brand.heading} numberOfLines={1}>
                {service.name}
              </AppText>
              <AppText size={12.5} color={brand.textMuted}>
                {`${formatINR(unit.total)} × ${quantity}`}
                {level ? ` · ${level.name}${unit.design > 0 ? ` +${formatINR(unit.design)}` : unit.quoteAtVisit ? ' · quote at visit' : ''}` : ''}
              </AppText>
            </View>
            <AppText size={14.5} weight="bold">
              {formatINR(unit.total * quantity)}
            </AppText>
          </View>
        ))}
      </Section>

      <Section title="Design" actionLabel="Edit" actionAccessibilityLabel="Edit design" onActionPress={() => navigation.popTo(Routes.ChooseDesign)} animateIndex={1}>
        <DetailRow
          icon="scissors"
          photo={referenceImage(draft.design)}
          title={[summary.designLevelsLabel, designLabel(draft.design)].filter(Boolean).join(' · ')}
          subtitle={draft.design.instructions.trim() || 'No instructions for the tailor'}
        />
      </Section>

      <Section title="Home visit" actionLabel="Edit" actionAccessibilityLabel="Edit home visit" onActionPress={() => navigation.popTo(Routes.ScheduleVisit)} animateIndex={2}>
        <DetailRow icon="calendar" title={`${summary.visitDate.label} · ${summary.timeSlot.label}`} subtitle={visitAddress} />
        <DetailRow icon={draft.speed === 'fastrack' ? 'zap' : 'clock'} title={speed.label} subtitle={speed.subtitle} />
        <DetailRow icon="ruler" title="Measurements" subtitle={measuredAtVisitNote} />
      </Section>

      <CouponSection animateIndex={3} />

      <Section title="Estimated bill" animateIndex={4}>
        {quote.customerLines.map(line => (
          <KeyValueRow
            key={line.label}
            label={line.label}
            value={line.amount === 0 ? 'Free' : formatINR(line.amount)}
            valueColor={line.amount === 0 ? 'success' : undefined}
          />
        ))}
        {quote.discount > 0 ? <KeyValueRow label={`Coupon ${coupon?.code ?? ''}`.trim()} value={`-${formatINR(quote.discount)}`} valueColor="success" /> : null}
        {quote.rewards > 0 ? <KeyValueRow label="Rewards" value={`-${formatINR(quote.rewards)}`} valueColor="success" /> : null}
        <View style={styles.divider} />
        <KeyValueRow label="Estimated total" value={formatINR(quote.customerTotal)} valueWeight="bold" size={16} />
        <KeyValueRow label="Pay now" value="₹0 · Free booking" valueColor="success" valueWeight="bold" />
        <KeyValueRow label={`After measurements (${ADVANCE_PCT}%)`} value={formatINR(quote.advance)} />
        <KeyValueRow label="At delivery" value={formatINR(quote.balance)} />
        {summary.quoteAtVisit ? (
          <AppText size={12.5} color={brand.textMuted} style={styles.quoteNote}>
            Custom / bridal design is priced by the tailor at the visit and added to the final bill.
          </AppText>
        ) : null}
      </Section>

      <FadeInUp index={5}>
        <InfoBanner tone="promo" icon="shieldCheck" message={bookingIsFreeNote()} style={styles.note} />
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  quoteNote: { marginTop: s(6) },
  steps: { marginHorizontal: s(6), marginBottom: s(12) },
  item: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingVertical: s(6) },
  photo: { width: s(48), height: s(48), borderRadius: s(12), backgroundColor: brand.chipTile },
  text: { flex: 1, minWidth: 0 },
  divider: { height: 1, backgroundColor: brand.cardBorder, marginVertical: s(6) },
  note: { marginTop: s(12) },
}));
