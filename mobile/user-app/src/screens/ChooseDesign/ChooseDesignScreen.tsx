import { View } from 'react-native';
import { AppText, Button, InfoBanner, Section, TextField } from '../../components/common';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { useSnackbar } from '../../components/feedback';
import { PillChip, StepProgress } from '../../components/booking';
import { getBoutique } from '../../data';
import { BOOKING_STEPS, instructionChips, measuredAtVisitNote, referencePhotos } from '../../data/booking';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { designLabel, useBooking } from '../../store';
import { createStyles } from '../../theme';
import { ReferencePhotoRow } from './components/ReferencePhotoRow';
import { FadeIn } from '../../components/animations';

export default function ChooseDesignScreen({ navigation }: RootStackScreenProps<'ChooseDesign'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { draft, summary, updateDesign } = useBooking();
  const { referencePhoto: photo, instructions, addedChips } = draft.design;
  const boutique = getBoutique(draft.boutiqueId);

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

  // Reached from Home's "Upload design" with an emptied cart → pick services first.
  const onNext = () => {
    if (summary.count === 0) {
      showSnackbar({ message: 'Add at least one service to continue', type: 'error' });
      navigation.navigate(Routes.BoutiqueDetail, { boutiqueId: boutique.id });
      return;
    }
    navigation.navigate(Routes.ScheduleVisit);
  };

  const header = (
    <>
      <GradientHeader
        title="Choose design"
        subtitle={`Step ${BOOKING_STEPS.design} of ${BOOKING_STEPS.total} · ${summary.itemsLabel || 'your outfit'} · ${boutique.name}`}
      />
      <FadeIn>
        <StepProgress step={BOOKING_STEPS.design} total={BOOKING_STEPS.total} />
      </FadeIn>
    </>
  );

  const footer = (
    <StickyFooter>
      <Button title="Next: Schedule Visit" onPress={onNext} />
    </StickyFooter>
  );

  return (
    <Screen header={header} footer={footer}>
      <FadeIn>
        <InfoBanner tone="tip" icon="ruler" message={`${measuredAtVisitNote} — nothing to measure now.`} />
      </FadeIn>

      <Section
        title="Reference photo"
        actionLabel="Gallery"
        onActionPress={() => navigation.popTo(Routes.BoutiqueDetail, { boutiqueId: boutique.id })}
        first
      >
        <ReferencePhotoRow
          photos={referencePhotos}
          selectedId={photo}
          onSelect={id => updateDesign({ referencePhoto: photo === id ? null : id })}
          onUpload={() => comingSoon('Uploading your own photo')}
        />
        <AppText size={12.5} color="textMuted" style={styles.designNote}>
          {`Design: ${designLabel(draft.design)}${photo ? '' : ' · tap a photo to share your style'}`}
        </AppText>
      </Section>

      <Section title="Instructions for tailor" animateIndex={1}>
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
  designNote: { marginTop: s(10) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: s(6), marginTop: s(8) },
}));
