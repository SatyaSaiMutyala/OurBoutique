import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Icon, InfoBanner, PressableScale } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { Pill } from '../../components/work';
import { Routes } from '../../navigation/routes';
import { withOrder } from '../../components/orders';
import type { RootStackScreenProps } from '../../navigation/types';
import { useOrders } from '../../store';
import { colors, createStyles } from '../../theme';
import type { OrderStage, VendorOrder } from '../../types/models';
import { WORK_STAGES, workStageIndex } from '../../utils/orders';
import { ProgressPhotos } from './components/ProgressPhotos';
import { StageRow } from './components/StageRow';

const READY_INDEX = WORK_STAGES.length - 1;

/** Index of the current work stage; −1 before payment, last index once handed over. */
function currentIndex(stage: OrderStage) {
  const i = workStageIndex(stage);
  if (i >= 0) return i;
  return stage === 'outForDelivery' || stage === 'delivered' ? READY_INDEX : -1;
}

/** Update stage (design 14): progress photos, stage picker, WhatsApp notify toggle. */
function UpdateStageContent({ navigation, order }: RootStackScreenProps<'UpdateStage'> & { order: VendorOrder }) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { setWorkStage } = useOrders();
  const firstName = order.customer.firstName;
  const awaitingPayment = order.stage === 'awaitingPayment';

  const [picked, setPicked] = useState(() => currentIndex(order.stage));
  const [notify, setNotify] = useState(true);

  // The customer may pay while this screen is open (awaitingPayment → fabricCollected).
  useEffect(() => setPicked(currentIndex(order.stage)), [order.stage]);

  const blocked = () =>
    showSnackbar({ message: `${firstName} hasn’t paid the advance yet · start stitching after it`, type: 'error' });

  const pick = (i: number) => (awaitingPayment ? blocked() : setPicked(i));

  // The button always says what it will do with the picked stage.
  const cta =
    picked === READY_INDEX ? (order.stage === 'ready' || order.stage === 'outForDelivery' ? 'Go to Handover' : 'Mark Ready for Delivery') : 'Save stage';

  const [saving, setSaving] = useState(false);
  const onSubmit = async () => {
    if (awaitingPayment) return blocked();
    if (saving) return;
    // Already handed over → just reopen the handover screen.
    if (order.stage === 'outForDelivery' || order.stage === 'delivered') {
      navigation.replace(Routes.DeliveryHandover, { orderId: order.id });
      return;
    }
    const stage = WORK_STAGES[picked]?.key;
    if (!stage) return;
    setSaving(true);
    // The server's reason shows when it can't move (already at that stage, the order moved on).
    const ok = await setWorkStage(order.id, stage);
    setSaving(false);
    if (!ok) return;
    if (picked === READY_INDEX) {
      if (notify) showSnackbar({ message: `${firstName} notified · order is ready for delivery`, type: 'success' });
      // Replace so "back" from the handover returns to where the stage was opened from.
      navigation.replace(Routes.DeliveryHandover, { orderId: order.id });
      return;
    }
    showSnackbar({ message: notify ? `Stage updated · ${firstName} notified` : 'Stage updated', type: 'success' });
    navigation.goBack();
  };

  const stateOf = (i: number) => (i < picked ? 'done' : i === picked ? 'current' : 'todo');

  return (
    <Screen
      header={<GradientHeader title={`#${order.id} · ${order.customer.name}`} subtitle={`${order.title} · due ${order.dueDate}`} />}
      footer={
        <StickyFooter>
          <Button title={cta} onPress={onSubmit} />
        </StickyFooter>
      }
    >
      {awaitingPayment ? (
        <InfoBanner tone="amber" icon="clock" message={`Waiting for ${firstName} to pay the advance · start stitching after it`} />
      ) : null}

      <ProgressPhotos
        firstName={firstName}
        onAddPhoto={() => showSnackbar({ message: 'Adding progress photos comes with the live app · sample photos shown', type: 'info' })}
      />

      <FadeInUp index={1} style={styles.section}>
        <AppText size={16} weight="bold" style={styles.sectionTitle} accessibilityRole="header">
          Current stage
        </AppText>
        <View accessibilityRole="radiogroup">
          {WORK_STAGES.map((stage, i) => (
            <StageRow
              key={stage.key}
              label={stage.label}
              sub={i === 0 && order.measurements ? order.measurements.takenOn : stage.sub}
              state={stateOf(i)}
              onPress={() => pick(i)}
            />
          ))}
        </View>
      </FadeInUp>

      <FadeInUp index={2}>
        <PressableScale
          onPress={() => setNotify(n => !n)}
          activeScale={0.99}
          accessibilityRole="switch"
          accessibilityLabel={`Notify ${firstName} on WhatsApp`}
          accessibilityState={{ checked: notify }}
          style={[styles.section, styles.notify]}
        >
          <Icon name="messageCircle" size={22} color="success" strokeWidth={2} />
          <AppText size={14} weight="semibold" style={styles.notifyText}>
            Notify {firstName} on WhatsApp
          </AppText>
          <Pill label={notify ? 'On' : 'Off'} tone={notify ? 'successSolid' : 'neutral'} />
        </PressableScale>
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  section: { marginTop: s(8), backgroundColor: colors.surface },
  sectionTitle: { paddingTop: s(14), paddingHorizontal: s(16), paddingBottom: s(4) },
  notify: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingVertical: s(12), paddingHorizontal: s(16) },
  notifyText: { flex: 1 },
}));

/** Waits for the order (the boutique's list loads after login) before showing it. */
export default withOrder(UpdateStageContent);
