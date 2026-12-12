import { View } from 'react-native';
import { Button, InfoBanner, Section, TextField } from '../../components/common';
import { GradientHeader, ResponsiveGrid, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { PillChip, StepProgress, StyleOptionCard } from '../../components/booking';
import {
  BOOKING_STEPS,
  instructionChips,
  measuredAtVisitNote,
  neckStyles,
  referencePhotos,
  sleeveStyles,
  type StyleOption,
} from '../../data/booking';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useBooking } from '../../store';
import { createStyles } from '../../theme';
import { ReferencePhotoRow } from './components/ReferencePhotoRow';
import { FadeIn } from '../../components/animations';

/** Tablets show more (not bigger) option cards per row. */
const OPTION_COLUMNS = { phone: 4, tablet: 6, largeTablet: 8 };

type StyleGridProps = { options: StyleOption[]; value: string; onChange: (id: string) => void };

function StyleGrid({ options, value, onChange }: StyleGridProps) {
  return (
    <ResponsiveGrid columns={OPTION_COLUMNS} gap={10}>
      {options.map(o => (
        <StyleOptionCard
          key={o.id}
          label={o.label}
          path={o.path}
          selected={o.id === value}
          onPress={() => onChange(o.id)}
        />
      ))}
    </ResponsiveGrid>
  );
}

export default function ChooseDesignScreen({ navigation }: RootStackScreenProps<'ChooseDesign'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { draft, summary, updateDesign } = useBooking();
  const { neck, sleeve, referencePhoto: photo, instructions, addedChips } = draft.design;

  const toggleChip = (chip: string) => {
    if (addedChips.includes(chip)) {
      updateDesign({
        addedChips: addedChips.filter(c => c !== chip),
        instructions: instructions.replace(` ${chip}.`, '').replace(`${chip}.`, '').trim(),
      });
      return;
    }
    const base = instructions.trim();
    updateDesign({
      addedChips: [...addedChips, chip],
      instructions: base ? `${base}${/[.!?]$/.test(base) ? '' : '.'} ${chip}.` : `${chip}.`,
    });
  };

  const comingSoon = (what: string) => showSnackbar({ message: `${what} is coming soon`, type: 'info' });

  const header = (
    <>
      <GradientHeader
        title="Choose design"
        subtitle={`Step ${BOOKING_STEPS.design} of ${BOOKING_STEPS.total} · ${summary.itemsLabel || 'your outfit'}`}
      />
      <FadeIn>
        <StepProgress step={BOOKING_STEPS.design} total={BOOKING_STEPS.total} />
      </FadeIn>
    </>
  );

  const footer = (
    <StickyFooter>
      <Button title="Next: Schedule Visit" onPress={() => navigation.navigate(Routes.ScheduleVisit)} />
    </StickyFooter>
  );

  return (
    <Screen header={header} footer={footer}>
      <FadeIn>
        <InfoBanner tone="tip" icon="ruler" message={`${measuredAtVisitNote} — nothing to measure now.`} />
      </FadeIn>

      <Section title="Neck style">
        <StyleGrid options={neckStyles} value={neck} onChange={id => updateDesign({ neck: id })} />
      </Section>

      <Section title="Sleeve style" animateIndex={1}>
        <StyleGrid options={sleeveStyles} value={sleeve} onChange={id => updateDesign({ sleeve: id })} />
      </Section>

      <Section
        title="Reference photo"
        actionLabel="Gallery"
        onActionPress={() => comingSoon('Design gallery')}
        animateIndex={2}
      >
        <ReferencePhotoRow
          photos={referencePhotos}
          selectedId={photo}
          onSelect={id => updateDesign({ referencePhoto: photo === id ? null : id })}
          onUpload={() => comingSoon('Photo upload')}
        />
      </Section>

      <Section title="Instructions for tailor" animateIndex={3}>
        <TextField
          value={instructions}
          onChangeText={text => updateDesign({ instructions: text })}
          multiline
          placeholder="Anything the tailor should know?"
          accessibilityLabel="Instructions for tailor"
          style={styles.textarea}
        />
        <View style={styles.chips}>
          {instructionChips.map(chip => (
            <PillChip
              key={chip}
              label={`+ ${chip}`}
              weight="regular"
              selected={addedChips.includes(chip)}
              onPress={() => toggleChip(chip)}
            />
          ))}
        </View>
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s, fs, fonts }) => ({
  textarea: {
    borderRadius: s(12),
    minHeight: s(62),
    padding: s(12),
    fontFamily: fonts.regular,
    fontSize: fs(14),
    lineHeight: fs(20),
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: s(6), marginTop: s(8) },
}));
