import { useRef, useState } from 'react';
import { Keyboard, View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Button, Section } from '../../components/common';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { extraCharges, linkedBank, servicePrices, type ServicePrice } from '../../data/onboarding';
import { formatINR } from '../../utils/format';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { BankAccountRow, ServicePriceRow } from './components';

export default function PricesBankScreen({ navigation }: RootStackScreenProps<'PricesBank'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const [services, setServices] = useState<ServicePrice[]>(servicePrices);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  // Mirrors editingId synchronously so blur + submit don't commit twice.
  const editingRef = useRef<string | null>(null);
  const draftRef = useRef('');

  const updateDraft = (value: string) => {
    draftRef.current = value;
    setDraft(value);
  };

  const commit = (id: string) => {
    if (editingRef.current !== id) return;
    editingRef.current = null;
    setEditingId(null);
    const price = Number(draftRef.current);
    const service = services.find(item => item.id === id);
    if (!price) {
      showSnackbar({ message: `Enter a price for ${service?.name ?? 'this service'}`, type: 'error' });
      return;
    }
    setServices(list => list.map(item => (item.id === id ? { ...item, price } : item)));
  };

  const startEdit = (service: ServicePrice) => {
    if (editingRef.current) commit(editingRef.current);
    editingRef.current = service.id;
    updateDraft(String(service.price));
    setEditingId(service.id);
  };

  const toggle = (id: string, enabled: boolean) =>
    setServices(list => list.map(item => (item.id === id ? { ...item, enabled } : item)));

  const handleSubmit = () => {
    if (editingRef.current) commit(editingRef.current);
    Keyboard.dismiss();
    if (!services.some(item => item.enabled)) {
      showSnackbar({ message: 'Turn on at least one service to continue', type: 'error' });
      return;
    }
    navigation.navigate(Routes.Approved);
  };

  return (
    <Screen
      header={<GradientHeader title="Services & prices" subtitle="Step 4–5 of 5 · customers see these" />}
      footer={
        <StickyFooter>
          <Button title="Submit for Approval" onPress={handleSubmit} />
        </StickyFooter>
      }
    >
      <Section
        title="Stitching"
        padded={false}
        right={
          <AppText size={12} color="textMuted">
            Tap a price to edit
          </AppText>
        }
        contentStyle={styles.listGap}
      >
        {services.map(service => (
          <ServicePriceRow
            key={service.id}
            service={service}
            editing={editingId === service.id}
            draft={draft}
            onToggle={enabled => toggle(service.id, enabled)}
            onStartEdit={() => startEdit(service)}
            onDraftChange={updateDraft}
            onCommit={() => commit(service.id)}
          />
        ))}
      </Section>

      <Section title="Extra charges" padded={false} animateIndex={2} contentStyle={styles.listGap}>
        {extraCharges.map(charge => (
          <View key={charge.id} style={styles.chargeRow}>
            <AppText size={15}>{charge.label}</AppText>
            <AppText size={15} weight="bold">
              {formatINR(charge.amount)}
            </AppText>
          </View>
        ))}
      </Section>

      <FadeInUp index={3}>
        <BankAccountRow name={linkedBank.name} detail={linkedBank.detail} />
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  /** Section header bottom padding is 6px in the design (Section adds 4). */
  listGap: { marginTop: s(2) },
  chargeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: s(10),
    paddingHorizontal: s(16),
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
}));
