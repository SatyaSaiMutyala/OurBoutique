import { useMemo, useRef, useState } from 'react';
import { createStyles } from '../../theme';
import { AppText, Section } from '../../components/common';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { ActionButton } from '../../components/orders';
import { useOrder, useOrders } from '../../store';
import { images } from '../../assets/images';
import { partner } from '../../data/partner';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import type { FabricDetails, VendorOrder } from '../../types/models';
import {
  STAGE_LABELS,
  blankDrafts,
  customerPaysOf,
  formatINR,
  isDraftComplete,
  measurementError,
  toPersonMeasurement,
  type MeasurementDraft,
} from '../../utils';
import { FabricFieldRow, FabricPhotos, PersonMeasurementCard, VisitStamp } from './components';

type FieldKey = 'type' | 'colour' | 'quantity' | 'lining';

/** Preset choices per fabric field (first = what the design shows). Tapping a row cycles through them. */
function fabricOptions(order: VendorOrder): Record<FieldKey, string[]> {
  const pcs = order.items.length;
  const piece = `${order.items[0]?.name ?? 'Blouse'} Piece`;
  return {
    type: [piece, 'Saree', 'Dress material', 'Running fabric'],
    colour: ['Pink & Blue', 'Pink', 'Blue', 'Multi-colour'],
    quantity: [`${pcs} ${pcs === 1 ? 'pc' : 'pcs'} · 1 m each`, `${pcs} ${pcs === 1 ? 'pc' : 'pcs'} · 2 m each`, `${pcs} ${pcs === 1 ? 'pc' : 'pcs'} · 4 m each`],
    lining: ['Not provided · use ours (+₹0)', 'Provided by customer'],
  };
}

const FIELDS: { key: FieldKey; label: string }[] = [
  { key: 'type', label: 'Fabric type' },
  { key: 'colour', label: 'Colour' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'lining', label: 'Lining' },
];

/** "4:30 PM" for the visit stamp. */
function clockTime(d: Date) {
  const h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

/**
 * At the home visit (after the visit code): take every person's measurements and collect the
 * fabric (design 12) → the measurements are stored on the order and the customer is asked to
 * pay in her app. Customers never enter measurements themselves.
 */
export default function CollectFabricScreen({ navigation, route }: RootStackScreenProps<'CollectFabric'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { submitMeasurements } = useOrders();
  const order = useOrder(route.params?.orderId);
  const firstName = order.customer.firstName;

  const options = useMemo(() => fabricOptions(order), [order]);
  const [choice, setChoice] = useState<Record<FieldKey, number>>({ type: 0, colour: 0, quantity: 0, lining: 0 });
  // One draft per item, the name pre-filled from the booking ("Priya", "Amma").
  const [drafts, setDrafts] = useState<MeasurementDraft[]>(() => blankDrafts(order));
  const submitted = useRef(false);
  const complete = drafts.filter(isDraftComplete).length;
  const [visitTime] = useState(() => clockTime(new Date()));
  const photos = useMemo(() => [images.fabrics.pink, images.fabrics.blue], []);
  const amount = formatINR(customerPaysOf(order));

  const cycle = (key: FieldKey) => setChoice(c => ({ ...c, [key]: (c[key] + 1) % options[key].length }));
  const setDraft = (i: number, draft: MeasurementDraft) => setDrafts(d => d.map((old, j) => (j === i ? draft : old)));

  const submit = () => {
    if (submitted.current) return;
    if (order.measurements) {
      showSnackbar({ message: `Measurements already submitted · order is ${STAGE_LABELS[order.stage].toLowerCase()}`, type: 'error' });
      return;
    }
    const error = measurementError(drafts);
    if (error) {
      showSnackbar({ message: error, type: 'error' });
      return;
    }
    const fabric: FabricDetails = {
      type: options.type[choice.type],
      colour: options.colour[choice.colour],
      quantity: options.quantity[choice.quantity],
      lining: options.lining[choice.lining],
      photos,
    };
    if (!submitMeasurements(order.id, fabric, drafts.map(toPersonMeasurement))) {
      showSnackbar({ message: `Measurements can’t be submitted · order is ${STAGE_LABELS[order.stage].toLowerCase()}`, type: 'error' });
      return;
    }
    submitted.current = true;
    // Back to the order this visit started from (no duplicate order screen on the stack).
    navigation.popTo(Routes.OrderDetails, { orderId: order.id });
    showSnackbar({ message: `Payment request sent to ${firstName}`, type: 'info' });
  };

  return (
    <Screen
      header={<GradientHeader title="Measurements & fabric" subtitle={`#${order.id} · customer sees this live`} />}
      footer={
        <StickyFooter>
          <ActionButton title="Submit & Request Payment" tone="purple" onPress={submit} />
          <AppText size={12} color="textMuted" align="center" style={styles.caption}>
            {`${firstName} pays ${amount} in her app, then you start stitching`}
          </AppText>
        </StickyFooter>
      }
    >
      <FabricPhotos photos={photos} onAdd={() => showSnackbar({ message: 'Taking fabric photos comes with the live app · sample photos attached', type: 'info' })} />

      <Section padded={false} animateIndex={1}>
        {FIELDS.map((f, i) => (
          <FabricFieldRow key={f.key} label={f.label} value={options[f.key][choice[f.key]]} divider={i > 0} onPress={() => cycle(f.key)} />
        ))}
      </Section>

      <Section
        title="Take measurements"
        right={
          <AppText size={13} weight="bold" color={complete === drafts.length ? 'success' : 'primary'}>
            {`${complete}/${drafts.length} done · inches`}
          </AppText>
        }
        padded={false}
        animateIndex={2}
      >
        {order.items.map((item, i) => (
          <PersonMeasurementCard key={`${item.person}-${i}`} item={item} index={i} draft={drafts[i]} onChange={d => setDraft(i, d)} />
        ))}
      </Section>

      <VisitStamp visitCode={order.visit.code} tailorId={partner.partnerId} time={visitTime} />
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  caption: { marginTop: s(8) },
}));
