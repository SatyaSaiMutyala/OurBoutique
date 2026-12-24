import { View } from 'react-native';
import { FadeIn } from '../../components/animations';
import { DesignLevelPicker, PillChip } from '../../components/booking';
import { BrandStepper, PillButton, TAILOR_STEPS } from '../../components/brand';
import { AppText, InfoBanner, Section, TextField } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, Screen, StickyFooter } from '../../components/layout';
import { instructionChips, measuredAtVisitNote, referencePhotos } from '../../data/booking';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { UPLOADED_PHOTO, useBooking } from '../../store';
import { rateCardOf } from '../../contract';
import { createStyles } from '../../theme';
import { pickPhotos } from '../../utils/pickPhotos';
import { ReferencePhotoRow } from './components/ReferencePhotoRow';

/** Step 2 of the tailoring flow · Choose Design — reference photo and tailor notes (no measurements). */
export default function ChooseDesignScreen({ navigation }: RootStackScreenProps<'ChooseDesign'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { draft, summary, updateDesign, setDesignLevel } = useBooking();
  const { referencePhoto, uploadedPhoto, instructions, addedChips } = draft.design;
  const { boutiqueId } = draft;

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

  const upload = async () => {
    const { uris, error } = await pickPhotos();
    if (error) showSnackbar({ message: error, type: 'error' });
    else if (uris[0]) updateDesign({ uploadedPhoto: uris[0], referencePhoto: UPLOADED_PHOTO });
  };

  const onNext = () => {
    if (summary.count === 0) {
      showSnackbar({ message: 'Add at least one service to continue', type: 'error' });
      navigation.navigate(Routes.BoutiqueDetail, { boutiqueId, tab: 'Services' });
      return;
    }
    navigation.navigate(Routes.ScheduleVisit);
  };

  const { count, lines } = summary;
  const card = rateCardOf(boutiqueId);
  const noun = lines.length === 1 ? `${lines[0].service.name.toLowerCase()}${count === 1 ? '' : 's'}` : 'items';
  const forWhom = count === 2 ? `both ${noun}` : `${count} ${noun}`;
  const photos = [
    ...(uploadedPhoto ? [{ id: UPLOADED_PHOTO, image: { uri: uploadedPhoto }, label: 'Your uploaded photo' }] : []),
    ...referencePhotos.map((p, i) => ({ ...p, label: `Reference photo ${i + 1}` })),
  ];

  return (
    <Screen
      gutter
      header={<AppHeader title="Choose Design" subtitle={`Step 2 of 3 · for ${forWhom}`} />}
      footer={
        <StickyFooter>
          <PillButton title="Next: Book Appointment" fullWidth size="lg" onPress={onNext} />
        </StickyFooter>
      }
    >
      <FadeIn>
        <View style={styles.steps}>
          <BrandStepper steps={TAILOR_STEPS} active={1} />
        </View>
        <InfoBanner tone="tip" icon="ruler" message={`${measuredAtVisitNote}.`} style={styles.banner} />
      </FadeIn>

      <Section title="Design level" first>
        {lines.map((line, i) => (
          <View key={line.service.id} style={i > 0 && styles.levelGap}>
            {lines.length > 1 && (
              <AppText size={13} weight="semibold" color="textMuted" style={styles.levelFor}>
                {line.service.name}
              </AppText>
            )}
            <DesignLevelPicker
              itemName={line.service.name}
              itemId={line.service.itemId}
              serviceId={line.service.serviceId}
              card={card}
              value={line.level?.id}
              onChange={levelId => setDesignLevel(line.service.id, levelId)}
            />
          </View>
        ))}
        {summary.quoteAtVisit && (
          <InfoBanner tone="tip" icon="ruler" message="Custom / bridal work is priced by the tailor at the home visit — you approve it before paying the advance." style={styles.quote} />
        )}
      </Section>

      <Section
        title="Reference photo"
        actionLabel="Gallery"
        actionAccessibilityLabel="Design gallery"
        onActionPress={() => navigation.popTo(Routes.BoutiqueDetail, { boutiqueId, tab: 'Photos' })}
        animateIndex={1}
      >
        <ReferencePhotoRow
          photos={photos}
          selectedId={referencePhoto}
          onSelect={id => updateDesign({ referencePhoto: referencePhoto === id ? null : id })}
          onUpload={upload}
        />
      </Section>

      <Section title="Instructions for tailor" animateIndex={2}>
        <TextField
          value={instructions}
          onChangeText={text => updateDesign({ instructions: text })}
          multiline
          maxLength={500}
          placeholder="Anything the tailor should know?"
          accessibilityLabel="Instructions for tailor"
          style={styles.textarea}
        />
        <View style={styles.chips}>
          {instructionChips.map(chip => (
            <PillChip key={chip} label={`+ ${chip}`} weight="regular" selected={addedChips.includes(chip)} onPress={() => toggleChip(chip)} />
          ))}
        </View>
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s, fs, fonts }) => ({
  steps: { marginHorizontal: s(6), marginBottom: s(12) },
  banner: { marginBottom: s(12) },
  textarea: { borderRadius: s(12), minHeight: s(62), padding: s(12), fontFamily: fonts.regular, fontSize: fs(14), lineHeight: fs(20) },
  levelGap: { marginTop: s(12) },
  levelFor: { marginBottom: s(6) },
  quote: { marginTop: s(10) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: s(6), marginTop: s(8) },
}));
