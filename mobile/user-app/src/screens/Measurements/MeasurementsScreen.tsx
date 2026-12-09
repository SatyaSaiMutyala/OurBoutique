import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, IconButton } from '../../components/common';
import { FadeInUp, FadeIn } from '../../components/animations';
import { GradientHeader, ResponsiveContainer, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { DashedTile, MeasurementRow, PillChip, ProfileCard } from '../../components/booking';
import { InfoBanner } from '../../components/common';
import {
  measurementFields,
  measurementProfiles,
  measurementStep,
  remeasureTip,
  sizePresets,
} from '../../data/booking';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useBooking } from '../../store';
import { colors, createStyles } from '../../theme';

export default function MeasurementsScreen({ navigation }: RootStackScreenProps<'Measurements'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const [active, setActive] = useState(0);
  const { draft, setMeasurement, applyPreset } = useBooking();
  const values = draft.measurements;
  const presets = draft.presets;

  const profile = measurementProfiles[active];

  const header = (
    <GradientHeader
      title="Measurements"
      subtitle={`${measurementProfiles.length} blouses · one per person`}
      right={
        <IconButton
          icon="video"
          accessibilityLabel="Video guide"
          onPress={() => showSnackbar({ message: 'Measurement video guide is coming soon', type: 'info' })}
        />
      }
    />
  );

  const footer = (
    <StickyFooter>
      <Button
        title="Save & Choose Design"
        onPress={() => {
          showSnackbar({ message: 'Measurements saved', type: 'success', duration: 2000 });
          navigation.navigate(Routes.ChooseDesign);
        }}
      />
    </StickyFooter>
  );

  return (
    <Screen header={header} footer={footer} constrain={false}>
      {/* People */}
      <FadeIn style={styles.peopleBar}>
        <ResponsiveContainer style={styles.peopleRow}>
          {measurementProfiles.map((p, i) => (
            <View key={p.id} style={styles.personCell}>
              <ProfileCard
                name={p.name}
                subtitle={p.subtitle}
                image={p.image}
                selected={i === active}
                onPress={() => setActive(i)}
              />
            </View>
          ))}
          <DashedTile
            icon="plus"
            accessibilityLabel="Add person"
            onPress={() => showSnackbar({ message: 'Adding another person is coming soon', type: 'info' })}
            style={styles.addTile}
          />
        </ResponsiveContainer>
      </FadeIn>

      <FadeInUp>
        <InfoBanner tone="tip" message={remeasureTip} />
      </FadeInUp>

      {/* Measurements form */}
      <View style={styles.form}>
        <ResponsiveContainer>
          <View style={styles.formHeader}>
            <AppText size={16} weight="bold" style={styles.formTitle}>
              {profile.shortName} · in inches
            </AppText>
            <View style={styles.presets}>
              {sizePresets.map(preset => (
                <PillChip
                  key={preset}
                  label={preset}
                  selected={presets[active] === preset}
                  onPress={() => applyPreset(active, preset)}
                />
              ))}
            </View>
          </View>
          {measurementFields.map((label, i) => (
            <MeasurementRow
              key={label}
              label={label}
              value={values[active][i]}
              step={measurementStep}
              onChange={v => setMeasurement(active, i, v)}
            />
          ))}
        </ResponsiveContainer>
      </View>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  peopleBar: {
    paddingVertical: s(14),
    paddingHorizontal: s(16),
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  peopleRow: { flexDirection: 'row', gap: s(10) },
  // Cards share the row on phones; on tablets they stop growing past a comfortable width.
  personCell: { flex: 1, maxWidth: s(240) },
  addTile: { width: s(54), flex: 1 },
  form: { marginTop: s(8), backgroundColor: colors.surface },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: s(8),
    paddingTop: s(14),
    paddingBottom: s(6),
    paddingHorizontal: s(16),
  },
  formTitle: { flexShrink: 1 },
  presets: { flexDirection: 'row', gap: s(6) },
}));
