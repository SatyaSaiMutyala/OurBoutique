import { Image, View } from 'react-native';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import { images } from '../../../assets/images';
import { colors, createStyles } from '../../../theme';

type Props = { firstName: string; onAddPhoto: () => void };

const PHOTOS = [images.progress.blouse1, images.progress.blouse2];

/** Progress photo strip + "Add photo" tile (design 14, first band). */
export function ProgressPhotos({ firstName, onAddPhoto }: Props) {
  const styles = useStyles();
  return (
    <FadeInUp style={styles.band}>
      {PHOTOS.map((src, i) => (
        <Image key={i} source={src} style={styles.photo} accessibilityLabel={`Progress photo ${i + 1}`} />
      ))}
      <PressableScale onPress={onAddPhoto} accessibilityLabel="Add photo" style={[styles.photo, styles.add]}>
        <Icon name="camera" size={22} color="primary" strokeWidth={1.8} />
        <AppText size={11.5} weight="bold" color="primary">
          Add photo
        </AppText>
      </PressableScale>
      <View style={styles.note}>
        <AppText size={12} color="textMuted">
          Progress photos are shared with {firstName}
        </AppText>
      </View>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  band: { flexDirection: 'row', gap: s(10), paddingVertical: s(14), paddingHorizontal: s(16), backgroundColor: colors.surface },
  photo: { width: s(74), height: s(84), borderRadius: s(10) },
  add: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.borderDashed,
    alignItems: 'center',
    justifyContent: 'center',
    gap: s(4),
  },
  note: { flex: 1, alignSelf: 'center' },
}));
