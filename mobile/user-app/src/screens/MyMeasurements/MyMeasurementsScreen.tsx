import { useMemo } from 'react';
import { View } from 'react-native';
import { AppText, Button, IconTile, InfoBanner, PressableScale, Section } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { GradientHeader, ResponsiveGrid, Screen } from '../../components/layout';
import { PersonMeasurementCard } from '../../components/orders';
import { profileMeasurements } from '../../contract';
import { noMeasurementsMessage, takenAtVisitLabel } from '../../data/account';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useOrders } from '../../store';
import { createStyles } from '../../theme';

/** Tablets show two people side by side. */
const COLUMNS = { phone: 1, tablet: 2 } as const;

/**
 * Account → My measurements. Read-only: every value was taken by a tailor at a home visit
 * (partner app → order → profile, contract `profileMeasurements`). Customers cannot add or edit.
 */
export default function MyMeasurementsScreen({ navigation }: RootStackScreenProps<'MyMeasurements'>) {
  const styles = useStyles();
  const { orders } = useOrders();
  const people = useMemo(() => profileMeasurements(orders), [orders]);

  const header = (
    <GradientHeader
      title="My measurements"
      subtitle={people.length ? `${people.length} ${people.length === 1 ? 'person' : 'people'} · taken by your tailor` : 'Taken by your tailor'}
    />
  );

  if (people.length === 0) {
    return (
      <Screen header={header}>
        <Section first>
          <View style={styles.empty}>
            <IconTile icon="ruler" size={64} radius={20} />
            <AppText size={15} weight="bold" align="center">
              {noMeasurementsMessage}
            </AppText>
            <AppText size={13} color="textMuted" align="center">
              They appear here and on your order right after the visit.
            </AppText>
            <Button title="Book a home visit" onPress={() => navigation.navigate(Routes.Boutiques)} style={styles.cta} />
          </View>
        </Section>
      </Screen>
    );
  }

  return (
    <Screen header={header}>
      <FadeInUp>
        <InfoBanner
          tone="tip"
          icon="ruler"
          message="Your tailor measures you at every home visit and updates these for you. All values in inches."
        />
      </FadeInUp>

      <Section title="Latest measurements" animateIndex={1}>
        <ResponsiveGrid columns={COLUMNS} gap={10} rowGap={14}>
          {people.map(p => (
            <View key={p.person}>
              <PersonMeasurementCard measurement={p} caption={takenAtVisitLabel(p)} />
              <PressableScale
                onPress={() => navigation.navigate(Routes.TrackOrder, { orderId: p.orderId })}
                accessibilityLabel={`View order ${p.orderId}`}
                hitSlop={8}
                style={styles.orderLink}
              >
                <AppText size={12.5} weight="bold" color="primary">
                  {`From order #${p.orderId}`}
                </AppText>
              </PressableScale>
            </View>
          ))}
        </ResponsiveGrid>
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  empty: { alignItems: 'center', gap: s(10), paddingVertical: s(24), paddingHorizontal: s(8) },
  cta: { alignSelf: 'stretch', marginTop: s(8) },
  orderLink: { marginTop: s(6), alignSelf: 'flex-start' },
}));
