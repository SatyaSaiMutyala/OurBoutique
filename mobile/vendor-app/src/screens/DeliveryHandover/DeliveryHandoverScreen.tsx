import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { AppText, Button } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { partner } from '../../data/partner';
import { Routes } from '../../navigation/routes';
import { withOrder } from '../../components/orders';
import type { RootStackScreenProps } from '../../navigation/types';
import { useListAgentsQuery } from '../../services/api/api';
import { useOrders } from '../../store';
import { colors, createStyles } from '../../theme';
import type { VendorOrder } from '../../types/models';
import { PLATFORM_SETTINGS } from '../../contract';
import { formatINR } from '../../utils/format';
import { advanceOf, balanceOf } from '../../utils/orders';
import { ChecklistItem } from './components/ChecklistItem';
import { DelivererOption } from './components/DelivererOption';
import { PaidCard } from './components/PaidCard';

/** First packing item, worded for the pieces in the order ("Both blouses ironed & tagged by name"). */
function ironedItem(order: VendorOrder) {
  const names = order.items.map(i => i.name.toLowerCase());
  if (names.length === 1) return `${order.items[0].name} ironed & tagged by name`;
  if (names.length === 2 && names[0] === names[1]) return `Both ${names[0]}s ironed & tagged by name`;
  return `All ${names.length} pieces ironed & tagged by name`;
}

/** Delivery handover (design 15): who delivers, the balance (online or cash), packing checklist, confirmation request. */
function DeliveryHandoverContent({ navigation, order }: RootStackScreenProps<'DeliveryHandover'> & { order: VendorOrder }) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { handOver } = useOrders();
  // Our delivery partners on duty (loaded when the handover opens). Switched off by the admin:
  // the boutique delivers every order itself, so there is nobody to choose and nothing to load.
  const partnersOn = PLATFORM_SETTINGS.deliveryPartners;
  const { data: agents = [] } = useListAgentsQuery(undefined, { skip: !partnersOn });
  const firstName = order.customer.firstName;
  const waiting = order.stage === 'outForDelivery';

  /** 'self' or a delivery partner's id. */
  const [picked, setPicked] = useState<string | null>(null);
  const by = picked ?? (order.deliveredBy === 'self' || !agents[0] ? 'self' : agents[0].id);
  const agent = agents.find(a => a.id === by);
  // Cash only when the admin allows it (Settings → "Cash at delivery"); she picks online or cash in her app.
  const cashAllowed = PLATFORM_SETTINGS.cashOnDelivery;
  const method = order.balance?.method;
  const balance = formatINR(balanceOf(order));
  const collector = by === 'self' ? 'You collect' : `${agent?.name ?? order.agentName ?? 'Our partner'} collects`;
  const checklist = useMemo(() => [ironedItem(order), 'Leftover fabric packed', 'Invoice printed'], [order]);
  const [checked, setChecked] = useState<boolean[]>(() => checklist.map(() => waiting));
  const [sending, setSending] = useState(false);

  // Customer confirmed receipt in her app (seen on refresh) → celebrate.
  useEffect(() => {
    if (order.stage === 'delivered') navigation.replace(Routes.OrderDelivered, { orderId: order.id });
  }, [order.stage, order.id, navigation]);

  const deliverers: { key: string; label: string; sub: string; emoji: string }[] = waiting
    ? [order.deliveredBy === 'self' ? { key: 'self', label: 'Myself', sub: partner.ownerName.split(' ')[0]!, emoji: '👩' } : { key: by, label: order.agentName ?? agent?.name ?? 'Delivery partner', sub: 'Delivery partner', emoji: '🛵' }]
    : [
        { key: 'self', label: 'Myself', sub: partner.ownerName.split(' ')[0]!, emoji: '👩' },
        // Two delivery partners fit beside "Myself".
        ...agents.slice(0, 2).map(a => ({ key: a.id, label: a.name, sub: 'Delivery partner', emoji: '🛵' })),
      ];

  const toggle = (i: number) => setChecked(prev => prev.map((c, j) => (j === i ? !c : c)));

  const onRequest = async () => {
    if (!checked.every(Boolean)) {
      showSnackbar({ message: 'Complete the packing checklist', type: 'error' });
      return;
    }
    if (sending) return;
    setSending(true);
    // The server's reason shows when it can't be handed over (not ready yet, the partner went off duty).
    const ok = await handOver(order.id, by === 'self' ? { by: 'self' } : { by: 'agent', agentId: by });
    setSending(false);
    if (ok) showSnackbar({ message: `${firstName} pays ${balance} and confirms in her app`, type: 'info' });
  };

  return (
    <Screen
      header={<GradientHeader title="Delivery handover" subtitle={`#${order.id} · ${order.customer.name}`} />}
      footer={
        <StickyFooter>
          <View style={styles.footer}>
            {waiting ? (
              <View style={styles.waiting} accessibilityLiveRegion="polite">
                <ActivityIndicator size="small" color={colors.primary} />
                <AppText size={13.5} weight="semibold" color="textBody">
                  {method === 'cash'
                    ? `Waiting for ${firstName} to confirm…`
                    : `Waiting for ${firstName} to pay ${balance} & confirm…`}
                </AppText>
              </View>
            ) : null}
            <Button title="Request Customer Confirmation" onPress={onRequest} disabled={waiting || sending} />
          </View>
        </StickyFooter>
      }
    >
      {partnersOn || order.deliveredBy === 'partner' ? (
      <FadeInUp style={styles.section}>
        <AppText size={15} weight="bold" style={styles.whoTitle} accessibilityRole="header">
          Who delivers?
        </AppText>
        <View style={styles.whoRow} accessibilityRole="radiogroup">
          {deliverers.map(d => (
            <DelivererOption
              key={d.key}
              label={d.label}
              sub={d.sub}
              emoji={d.emoji}
              selected={by === d.key}
              disabled={waiting}
              onPress={() => setPicked(d.key)}
            />
          ))}
        </View>
      </FadeInUp>
      ) : null}

      <PaidCard advance={advanceOf(order)} balance={balanceOf(order)} paidAt={order.paidAt} />

      <FadeInUp index={2} style={[styles.section, styles.gap]}>
        <AppText size={15} weight="bold" style={styles.whoTitle} accessibilityRole="header">
          How does {firstName} pay the balance?
        </AppText>
        <View style={styles.whoRow} accessibilityRole="radiogroup">
          <DelivererOption
            label="Online"
            sub="In her app"
            emoji="📱"
            selected={method === 'online'}
            disabled
            onPress={noop}
          />
          {cashAllowed ? (
            <DelivererOption
              label="Cash"
              sub={`${collector} ${balance}`}
              emoji="💵"
              selected={method === 'cash'}
              disabled
              onPress={noop}
            />
          ) : null}
        </View>
        <AppText size={12} color="textMuted" style={styles.cashNote}>
          {method === 'cash'
            ? 'The cash stays with you, so it is taken off what goes into your wallet.'
            : method === 'online'
              ? `${firstName} paid online in her app.`
              : `${firstName} picks this in her app at delivery.`}
        </AppText>
      </FadeInUp>

      <FadeInUp index={3} style={[styles.section, styles.gap]}>
        <AppText size={15} weight="bold" style={styles.listTitle} accessibilityRole="header">
          Packing checklist
        </AppText>
        {checklist.map((label, i) => (
          <ChecklistItem key={label} label={label} checked={checked[i]} disabled={waiting} onToggle={() => toggle(i)} />
        ))}
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  section: { backgroundColor: colors.surface },
  gap: { marginTop: s(8) },
  whoTitle: { paddingTop: s(14), paddingHorizontal: s(16), marginBottom: s(10) },
  whoRow: { flexDirection: 'row', gap: s(10), paddingHorizontal: s(16), paddingBottom: s(14) },
  listTitle: { paddingTop: s(14), paddingHorizontal: s(16), paddingBottom: s(4) },
  footer: { gap: s(10) },
  cashNote: { paddingHorizontal: s(16), paddingBottom: s(14), marginTop: -s(4) },
  waiting: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s(8) },
}));

/** The customer picks how she pays in her app: shown here, not chosen. */
const noop = () => undefined;

/** Waits for the order (the boutique's list loads after login) before showing it. */
export default withOrder(DeliveryHandoverContent);
