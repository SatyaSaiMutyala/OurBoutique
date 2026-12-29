import { useMemo } from 'react';
import { View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { AppText, Avatar, Icon, Section } from '../../components/common';
import { Shimmer, ShimmerGroup } from '../../components/feedback/Shimmer';
import { AppHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { measurementRows, measurementSummary, profileMeasurements } from '../../contract';
import { takenAtVisitLabel } from '../../data/account';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAccount, useOrders } from '../../store';
import { brand, createStyles } from '../../theme';

const VALUE_COLUMNS = { phone: 2, tablet: 3 };
const firstName = (name: string) => name.trim().split(/\s+/)[0].toLowerCase();

/** The customer's own photo; everyone else gets an initial on the pink tint. */
function PersonAvatar({ person }: { person: string }) {
  const styles = useStyles();
  const { profile } = useAccount();
  if (firstName(person) === firstName(profile.name)) return <Avatar source={profile.avatar} size={50} />;
  return (
    <View style={styles.initial}>
      <AppText size={18} weight="bold" color={brand.plum}>
        {person.trim().charAt(0).toUpperCase()}
      </AppText>
    </View>
  );
}

/** Every person the tailors measured at home visits, all values, read-only (contract `profileMeasurements`). */
export default function MyMeasurementsScreen({ navigation }: RootStackScreenProps<'MyMeasurements'>) {
  const styles = useStyles();
  const { orders, loading } = useOrders();
  const people = useMemo(() => profileMeasurements(orders), [orders]);
  const subtitle = loading ? 'Loading…' : people.length ? `${people.length} ${people.length === 1 ? 'person' : 'people'} · taken by your tailor` : 'Taken at your home visit';

  return (
    <Screen header={<AppHeader title="My measurements" subtitle={subtitle} />} tabBar={Routes.Account} gutter>
      {loading ? (
        <Section variant="page" first animateIndex={null}>
          <ShimmerGroup label="Loading your measurements">
            <View style={styles.person}>
              <Shimmer h={50} circle />
              <View style={[styles.flex, styles.loadingTitle]}>
                <Shimmer w="45%" h={16} r={6} />
                <Shimmer w="70%" h={11} />
              </View>
            </View>
            <ResponsiveGrid columns={VALUE_COLUMNS} gap={8}>
              {Array.from({ length: 6 }, (_, i) => (
                <View key={i} style={[styles.value, styles.loadingValue]}>
                  <Shimmer w="55%" h={10} />
                  <Shimmer w="35%" h={14} />
                </View>
              ))}
            </ResponsiveGrid>
          </ShimmerGroup>
        </Section>
      ) : people.length === 0 ? (
        <Section variant="page" first animateIndex={1} contentStyle={styles.empty}>
          <Icon name="ruler" size={20} color={brand.plum} />
          <AppText size={14} color={brand.text} style={styles.flex}>
            <AppText size={14} weight="bold" color={brand.text}>
              No measurements yet.
            </AppText>{' '}
            Your tailor measures you at the home visit — free — they appear here after your first visit.
          </AppText>
        </Section>
      ) : null}

      {people.map((p, i) => (
        <Section key={p.person} variant="page" first={i === 0} animateIndex={i + 1}>
          <View style={styles.person}>
            <PersonAvatar person={p.person} />
            <View style={styles.flex}>
              <AppText family="serif" size={18} weight="bold" letterSpacing={-0.2} color={brand.heading} numberOfLines={1} accessibilityRole="header">
                {p.person}
              </AppText>
              <AppText size={12.5} color={brand.textMuted} numberOfLines={1}>
                {measurementSummary(p.values)}
              </AppText>
            </View>
          </View>
          <ResponsiveGrid columns={VALUE_COLUMNS} gap={8}>
            {measurementRows(p.values).map(row => (
              <View key={row.label} accessible accessibilityLabel={`${row.label}: ${row.value}`} style={styles.value}>
                <AppText size={12} color={brand.textMuted} numberOfLines={1}>
                  {row.label}
                </AppText>
                <AppText size={15} weight="bold" color={brand.plum}>
                  {row.value}
                </AppText>
              </View>
            ))}
          </ResponsiveGrid>
          <AppText size={12.5} color={brand.textMuted} style={styles.taken}>
            {takenAtVisitLabel(p)} ·{' '}
            <AppText
              size={12.5}
              weight="bold"
              color={brand.magenta}
              accessibilityRole="link"
              accessibilityLabel={`View order ${p.orderId}`}
              onPress={() => navigation.navigate(Routes.TrackOrder, { orderId: p.orderId })}
            >
              order #{p.orderId}
            </AppText>
          </AppText>
        </Section>
      ))}

      <FadeInUp index={people.length + 1} style={styles.note}>
        <Icon name="info" size={16} color={brand.plum} />
        <AppText size={12.5} color={brand.textMuted} style={styles.flex}>
          Your tailor measures every person at the home visit and saves it here — nothing to enter yourself.
        </AppText>
      </FadeInUp>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  flex: { flex: 1, minWidth: 0 },
  empty: { flexDirection: 'row', gap: s(10), alignItems: 'flex-start' },
  person: { flexDirection: 'row', alignItems: 'center', gap: s(12), marginBottom: s(14) },
  initial: { width: s(50), height: s(50), borderRadius: s(25), backgroundColor: brand.navPill, alignItems: 'center', justifyContent: 'center' },
  value: { paddingVertical: s(8), paddingHorizontal: s(12), borderRadius: s(12), borderWidth: 1, borderColor: brand.cardBorder, backgroundColor: brand.lavenderCard },
  taken: { marginTop: s(10) },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(8),
    marginTop: s(20),
    paddingVertical: s(12),
    paddingHorizontal: s(14),
    borderRadius: s(14),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    backgroundColor: brand.pinkCard,
  },
  loadingTitle: { gap: s(7) },
  loadingValue: { gap: s(8) },
}));
