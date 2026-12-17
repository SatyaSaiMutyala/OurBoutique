import { useState } from 'react';
import { Image, View } from 'react-native';
import { AppText, Avatar, Button, InfoBanner, PressableScale, Section, TextField } from '../../components/common';
import { FadeIn } from '../../components/animations';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { PillChip, StepProgress } from '../../components/booking';
import { BillDetails, KeyValueRow } from '../../components/orders';
import { getBoutique } from '../../data';
import { BOOKING_STEPS, coupons, deliverySpeeds, referencePhotos } from '../../data/booking';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { designLabel, quoteBillLines, useAccount, useBooking } from '../../store';
import { colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';

/**
 * Step 3 — review everything, apply a coupon and confirm. Booking is free: the bill is an estimate
 * (no platform fee) and is paid only after the tailor takes measurements at the home visit.
 */
export default function ReviewBookingScreen({ navigation }: RootStackScreenProps<'ReviewBooking'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { draft, summary, applyCoupon, removeCoupon, confirmBooking } = useBooking();
  const { visitAddress } = useAccount();
  const [code, setCode] = useState('');
  const boutique = getBoutique(draft.boutiqueId);
  const photo = referencePhotos.find(p => p.id === draft.design.referencePhoto);
  const speed = deliverySpeeds.find(d => d.id === draft.speed) ?? deliverySpeeds[0];
  const { quote } = summary;
  const appliedCode = quote.discount > 0 ? summary.coupon?.code : undefined;

  const bill = [
    ...quoteBillLines(summary, appliedCode).map(line => ({ label: line.label, amount: line.amount })),
    { label: 'Estimated total', amount: quote.customerTotal, emphasis: 'total' as const, dividerBefore: true },
  ];

  const apply = (value: string) => {
    const error = applyCoupon(value);
    if (error) {
      showSnackbar({ message: error, type: 'error' });
      return;
    }
    setCode('');
    showSnackbar({ message: `${value.trim().toUpperCase()} applied`, type: 'success' });
  };

  const remove = () => {
    removeCoupon();
    showSnackbar({ message: 'Coupon removed', type: 'info' });
  };

  const onConfirm = () => {
    const orderId = confirmBooking();
    if (!orderId) {
      showSnackbar({ message: 'Add at least one service to book a visit', type: 'error' });
      return;
    }
    // The booking is placed — the booking form leaves the stack (back from Confirmed goes Home).
    navigation.reset({ index: 1, routes: [{ name: Routes.MainTabs }, { name: Routes.BookingConfirmed, params: { orderId } }] });
  };

  const header = (
    <>
      <GradientHeader
        title="Review booking"
        subtitle={`Step ${BOOKING_STEPS.review} of ${BOOKING_STEPS.total} · booking is free`}
      />
      <FadeIn>
        <StepProgress step={BOOKING_STEPS.review} total={BOOKING_STEPS.total} />
      </FadeIn>
    </>
  );

  const footer = (
    <StickyFooter caption="Pay after measurements" value={formatINR(quote.customerTotal)}>
      <Button title="Confirm Booking" onPress={onConfirm} />
    </StickyFooter>
  );

  return (
    <Screen header={header} footer={footer}>
      <Section
        title="Boutique & services"
        actionLabel="Edit services"
        onActionPress={() => navigation.popTo(Routes.BoutiqueDetail, { boutiqueId: boutique.id })}
        first
      >
        <View style={styles.row}>
          <Avatar source={boutique.image} size={44} radius={10} borderWidth={0} />
          <View style={styles.rowText}>
            <AppText size={14.5} weight="bold">
              {boutique.name}
            </AppText>
            <AppText size={12.5} color="textMuted">
              {summary.itemsLabel}
            </AppText>
          </View>
        </View>
      </Section>

      <Section title="Design" actionLabel="Edit design" onActionPress={() => navigation.popTo(Routes.ChooseDesign)} animateIndex={1}>
        <View style={styles.row}>
          {photo ? <Image source={photo.image} style={styles.photo} resizeMode="cover" /> : null}
          <View style={styles.rowText}>
            <AppText size={14.5} weight="bold">
              {designLabel(draft.design)}
            </AppText>
            <AppText size={12.5} color="textMuted">
              {draft.design.instructions.trim() || 'No extra instructions'}
            </AppText>
          </View>
        </View>
      </Section>

      <Section title="Home visit" actionLabel="Edit visit" onActionPress={() => navigation.popTo(Routes.ScheduleVisit)} animateIndex={2}>
        <KeyValueRow label="Date & time" value={`${summary.visitDate.label} · ${summary.timeSlot.label}`} />
        <KeyValueRow label="Delivery" value={`${speed.label} · ${speed.subtitle}`} />
        <PressableScale
          onPress={() => navigation.navigate(Routes.Addresses, { pick: true })}
          accessibilityLabel="Change visit address"
          activeScale={0.99}
          style={styles.address}
        >
          <View style={styles.rowText}>
            <AppText size={12.5} color="textMuted">
              Visit address
            </AppText>
            <AppText size={13.5} weight="semibold">
              {visitAddress}
            </AppText>
          </View>
          <AppText size={13} weight="bold" color="primary">
            Change
          </AppText>
        </PressableScale>
      </Section>

      <Section title="Coupon" animateIndex={3}>
        {appliedCode ? (
          <View style={styles.applied}>
            <View style={styles.rowText}>
              <AppText size={14} weight="bold" color="success">
                {`${appliedCode} applied`}
              </AppText>
              <AppText size={12.5} color="textMuted">
                {`You save ${formatINR(quote.discount)} · ${summary.coupon?.description ?? ''}`}
              </AppText>
            </View>
            <PressableScale onPress={remove} accessibilityLabel="Remove coupon" hitSlop={10}>
              <AppText size={13} weight="bold" color="primary">
                Remove
              </AppText>
            </PressableScale>
          </View>
        ) : (
          <>
            <View style={styles.couponRow}>
              <TextField
                value={code}
                onChangeText={setCode}
                placeholder="Enter coupon code"
                autoCapitalize="characters"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={() => apply(code)}
                accessibilityLabel="Coupon code"
                containerStyle={styles.couponField}
              />
              <Button title="Apply" size="md" fullWidth={false} shine={false} onPress={() => apply(code)} />
            </View>
            <View style={styles.chips}>
              {coupons.map(c => (
                <PillChip key={c.code} label={`${c.code} · ${c.title}`} weight="regular" onPress={() => apply(c.code)} />
              ))}
            </View>
          </>
        )}
      </Section>

      <BillDetails title="Estimated bill" lines={bill} collapsible={false} style={styles.bill} />

      <Section padded={false} animateIndex={4}>
        <InfoBanner
          tone="promo"
          icon="shieldCheck"
          message="Booking is free — your tailor measures you at home and shares the final bill. Pay only then."
        />
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  rowText: { flex: 1, minWidth: 0, gap: s(2) },
  photo: { width: s(52), height: s(60), borderRadius: s(10) },
  address: { flexDirection: 'row', alignItems: 'center', gap: s(12), marginTop: s(6) },
  applied: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    padding: s(12),
    borderRadius: s(12),
    backgroundColor: colors.successTint,
  },
  couponRow: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
  couponField: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: s(6), marginTop: s(10) },
  bill: { marginTop: s(8) },
}));
