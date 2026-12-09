import { Image, View, type ImageSourcePropType } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Icon, PressableScale, Section } from '../../../components/common';

type Props = { photos: ImageSourcePropType[]; onAdd: () => void };

/** "Fabric photos" strip: 92px thumbnails + dashed Add tile. */
export function FabricPhotos({ photos, onAdd }: Props) {
  const styles = useStyles();
  return (
    <Section title="Fabric photos" right={<AppText size={13} weight="bold" color="primary">{`${photos.length} added`}</AppText>} first animateIndex={0}>
      <View style={styles.row}>
        {photos.map((src, i) => (
          <Image key={i} source={src} style={styles.photo} resizeMode="cover" accessibilityLabel={`Fabric photo ${i + 1}`} />
        ))}
        <PressableScale onPress={onAdd} accessibilityLabel="Add photo" style={[styles.photo, styles.add]}>
          <Icon name="camera" size={24} color="primary" strokeWidth={1.8} />
          <AppText size={12} weight="bold" color="primary">
            Add
          </AppText>
        </PressableScale>
      </View>
    </Section>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: s(10) },
  photo: { width: s(92), height: s(92), borderRadius: s(12) },
  add: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.borderDashed,
    alignItems: 'center',
    justifyContent: 'center',
    gap: s(4),
  },
}));
