import { Image, ScrollView } from 'react-native';
import { PressableScale } from '../../../components/common';
import { DashedTile } from '../../../components/booking';
import { colors, createStyles } from '../../../theme';
import type { ReferencePhoto } from '../../../data/booking';

type Props = {
  photos: ReferencePhoto[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onUpload: () => void;
};

/** Upload tile + horizontally scrolling reference photos; the chosen one gets an accent ring. */
export function ReferencePhotoRow({ photos, selectedId, onSelect, onUpload }: Props) {
  const styles = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      <DashedTile
        icon="uploadCloud"
        label="Upload"
        iconSize={28}
        strokeWidth={1.8}
        animateIcon
        onPress={onUpload}
        style={[styles.tile, styles.upload]}
      />
      {photos.map((photo, i) => {
        const selected = photo.id === selectedId;
        return (
          <PressableScale
            key={photo.id}
            onPress={() => onSelect(photo.id)}
            accessibilityRole="radio"
            accessibilityLabel={`Reference photo ${i + 1}`}
            accessibilityState={{ selected }}
            style={[styles.tile, styles.photo, selected && styles.selected]}
          >
            <Image source={photo.image} style={styles.image} resizeMode="cover" />
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}

const useStyles = createStyles(({ s }) => ({
  scroll: { marginHorizontal: -s(16) },
  content: { gap: s(10), paddingHorizontal: s(16) },
  tile: { width: s(86), height: s(96), borderRadius: s(12) },
  upload: { borderRadius: s(12) },
  photo: { overflow: 'hidden', borderWidth: 2, borderColor: colors.transparent },
  selected: { borderColor: colors.accent },
  image: { width: '100%', height: '100%' },
}));
