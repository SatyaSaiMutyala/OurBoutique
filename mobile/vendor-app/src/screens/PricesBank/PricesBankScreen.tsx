import { useRef, useState } from 'react';
import { Keyboard, View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Button, Section } from '../../components/common';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { extraCharges, withSavedCharges, withSavedPrices, type DesignCharge, type ServicePrice } from '../../data/onboarding';
import { usePartner } from '../../store';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { BankAccountRow, ServicePriceRow } from './components';

/** Row keys: `item:<id>` for a stitching price, `design:<serviceId:levelId>` for a design charge. */
type RowKey = `item:${string}` | `design:${string}`;

/** Services in admin order, each with its items (one item when the service has no types). */
function groupByService<T extends { serviceId: string; serviceName: string }>(rows: T[]) {
  const groups: { serviceId: string; serviceName: string; rows: T[] }[] = [];
  for (const row of rows) {
    const group = groups.find(g => g.serviceId === row.serviceId);
    if (group) group.rows.push(row);
    else groups.push({ serviceId: row.serviceId, serviceName: row.serviceName, rows: [row] });
  }
  return groups;
}

/**
 * "Pricing Details": the boutique's starting price for every service the admin offers (and
 * each type, like Anarkali Kurthi), its extra charge per design level, and the additional
 * services the admin sets for everyone.
 */
export default function PricesBankScreen({ navigation, route }: RootStackScreenProps<'PricesBank'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { services: savedServices, designCharges: savedCharges, saveServices, status, bank, signedIn, hasBoutique } = usePartner();
  const [saving, setSaving] = useState(false);
  // From Home / Store once live: edit prices and go back (not sign-up steps 4–5).
  const managing = route.params?.mode === 'manage';
  const [services, setServices] = useState<ServicePrice[]>(savedServices);
  const [charges, setCharges] = useState<DesignCharge[]>(savedCharges);
  // The admin changed services or design levels (pull-to-refresh, back to the app): show them,
  // keeping the prices typed here that aren't saved yet.
  const [syncedFrom, setSyncedFrom] = useState({ savedServices, savedCharges });
  if (syncedFrom.savedServices !== savedServices || syncedFrom.savedCharges !== savedCharges) {
    setSyncedFrom({ savedServices, savedCharges });
    setServices(prev => withSavedPrices(prev));
    setCharges(prev => withSavedCharges(prev));
  }
  // Mirrors of the lists so a price committed during submit is saved too.
  const servicesRef = useRef(services);
  servicesRef.current = services;
  const chargesRef = useRef(charges);
  chargesRef.current = charges;
  const [editingKey, setEditingKey] = useState<RowKey | null>(null);
  const [draft, setDraft] = useState('');
  // Mirrors editingKey synchronously so blur + submit don't commit twice.
  const editingRef = useRef<RowKey | null>(null);
  const draftRef = useRef('');

  const updateDraft = (value: string) => {
    draftRef.current = value;
    setDraft(value);
  };

  const commit = (key: RowKey) => {
    if (editingRef.current !== key) return;
    editingRef.current = null;
    setEditingKey(null);
    const amount = Number(draftRef.current);
    if (key.startsWith('item:')) {
      const id = key.slice(5);
      const service = servicesRef.current.find(item => item.id === id);
      if (!amount) {
        showSnackbar({ message: `Enter a starting price for ${service?.name ?? 'this item'}`, type: 'error' });
        return;
      }
      const next = servicesRef.current.map(item => (item.id === id ? { ...item, price: amount } : item));
      servicesRef.current = next;
      setServices(next);
      return;
    }
    // A design charge can be ₹0 (no extra for that level).
    const id = key.slice(7);
    const next = chargesRef.current.map(c => (c.id === id ? { ...c, amount } : c));
    chargesRef.current = next;
    setCharges(next);
  };

  const startEdit = (key: RowKey, price: number) => {
    if (editingRef.current) commit(editingRef.current);
    editingRef.current = key;
    updateDraft(String(price));
    setEditingKey(key);
  };

  const toggle = (id: string, enabled: boolean) => {
    const next = servicesRef.current.map(item => (item.id === id ? { ...item, enabled } : item));
    servicesRef.current = next;
    setServices(next);
  };

  /** First problem with the prices, in words the partner understands ('' = all fine). */
  const problemOf = (list: ServicePrice[], designList: DesignCharge[]) => {
    if (!list.some(item => item.enabled)) return 'Turn on at least one service to continue';
    for (const group of groupByService(designList)) {
      const extras = group.rows.filter(c => c.kind === 'extra');
      for (let i = 1; i < extras.length; i += 1) {
        if (extras[i].amount < extras[i - 1].amount) {
          return `${group.serviceName}: ${extras[i].levelName} can’t cost less than ${extras[i - 1].levelName}`;
        }
      }
    }
    return '';
  };

  const handleSubmit = async () => {
    if (saving) return;
    if (editingRef.current) commit(editingRef.current);
    Keyboard.dismiss();
    const list = servicesRef.current;
    const designList = chargesRef.current;
    const problem = problemOf(list, designList);
    if (problem) {
      showSnackbar({ message: problem, type: 'error' });
      return;
    }
    setSaving(true);
    const saved = await saveServices(list, designList);
    setSaving(false);
    if (!saved.ok) {
      showSnackbar({ message: saved.message, type: 'error' });
      return;
    }
    if (managing) {
      showSnackbar({ message: 'Prices saved · customers see them now', type: 'success' });
      navigation.goBack();
      return;
    }
    // Still waiting for the admin: back to the checklist (the approval screen shows once approved).
    if (status === 'pending') {
      showSnackbar({ message: 'Prices saved · customers see them once you’re approved', type: 'success' });
      navigation.reset({ index: 0, routes: [{ name: Routes.Onboarding }] });
      return;
    }
    navigation.navigate(Routes.Approved);
  };

  const offered = new Set(services.filter(item => item.enabled).map(item => item.serviceId));
  const designGroups = groupByService(charges).filter(group => offered.has(group.serviceId));

  return (
    <Screen
      header={
        <GradientHeader
          title="Pricing details"
          subtitle={managing ? 'Customers see these prices' : 'Step 4–5 of 5 · customers see these'}
        />
      }
      footer={
        <StickyFooter>
          <Button title={managing ? 'Save prices' : 'Submit for Approval'} onPress={handleSubmit} loading={saving} />
        </StickyFooter>
      }
    >
      <Section
        title="Stitching prices"
        padded={false}
        right={
          <AppText size={12} color="textMuted">
            Starting from · tap to edit
          </AppText>
        }
        contentStyle={styles.listGap}
      >
        {groupByService(services).map(group => (
          <View key={group.serviceId}>
            {group.rows.length > 1 || group.rows[0].id !== group.serviceId ? (
              <AppText size={13} weight="bold" color="textMuted" style={styles.groupTitle}>
                {group.serviceName.toUpperCase()}
              </AppText>
            ) : null}
            {group.rows.map(service => {
              const key: RowKey = `item:${service.id}`;
              return (
                <ServicePriceRow
                  key={service.id}
                  service={service}
                  editing={editingKey === key}
                  draft={draft}
                  onToggle={enabled => toggle(service.id, enabled)}
                  onStartEdit={() => startEdit(key, service.price)}
                  onDraftChange={updateDraft}
                  onCommit={() => commit(key)}
                />
              );
            })}
          </View>
        ))}
      </Section>

      <Section title="Design-based additional charges" padded={false} animateIndex={2} contentStyle={styles.listGap}>
        <AppText size={12} color="textMuted" style={styles.help}>
          Added on top of the starting price when the customer picks that design.
        </AppText>
        {designGroups.map(group => (
          <View key={group.serviceId}>
            <AppText size={13} weight="bold" color="textMuted" style={styles.groupTitle}>
              {group.serviceName.toUpperCase()}
            </AppText>
            {group.rows.map(charge => {
              if (charge.kind !== 'extra') {
                return (
                  <View key={charge.id} style={styles.chargeRow}>
                    <View style={styles.chargeName}>
                      <AppText size={15} weight="semibold">
                        {charge.levelName}
                      </AppText>
                      <AppText size={12} color="textMuted">
                        {charge.description}
                      </AppText>
                    </View>
                    <AppText size={14} weight="bold" color={charge.kind === 'included' ? 'success' : 'accent'}>
                      {charge.kind === 'included' ? 'Included' : 'Custom quote'}
                    </AppText>
                  </View>
                );
              }
              const key: RowKey = `design:${charge.id}`;
              return (
                <ServicePriceRow
                  key={charge.id}
                  service={{ name: `${group.serviceName} · ${charge.levelName}`, price: charge.amount }}
                  caption={charge.description}
                  plus
                  editing={editingKey === key}
                  draft={draft}
                  onStartEdit={() => startEdit(key, charge.amount)}
                  onDraftChange={updateDraft}
                  onCommit={() => commit(key)}
                />
              );
            })}
          </View>
        ))}
        <AppText size={12} color="textMuted" style={styles.help}>
          Custom / bridal designs: you quote the price at the home visit, before the customer pays.
        </AppText>
      </Section>

      <Section title="Additional services" padded={false} animateIndex={3} contentStyle={styles.listGap}>
        <AppText size={12} color="textMuted" style={styles.help}>
          Same for every boutique · set by the My Boutique team
        </AppText>
        {extraCharges().map(charge => (
          <View key={charge.id} style={styles.chargeRow}>
            <View style={styles.chargeName}>
              <AppText size={15}>{charge.label}</AppText>
              <AppText size={12} color="textMuted">
                {charge.note}
              </AppText>
            </View>
            <AppText size={15} weight="bold">
              {charge.amount}
            </AppText>
          </View>
        ))}
      </Section>

      <FadeInUp index={4}>
        <BankAccountRow
          name={bank ? bank.name : 'Add your bank account'}
          detail={bank ? `Account ending ${bank.account.slice(-4)} · ${bank.ifsc}` : 'Your withdrawals are paid here'}
          linked={!!bank}
          onPress={signedIn && hasBoutique ? () => navigation.navigate(Routes.BankAccount) : undefined}
        />
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  /** Section header bottom padding is 6px in the design (Section adds 4). */
  listGap: { marginTop: s(2) },
  groupTitle: { paddingHorizontal: s(16), paddingTop: s(12), paddingBottom: s(4), letterSpacing: 0.6 },
  help: { paddingHorizontal: s(16), paddingBottom: s(8) },
  chargeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: s(12),
    paddingVertical: s(10),
    paddingHorizontal: s(16),
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  chargeName: { flex: 1 },
}));
