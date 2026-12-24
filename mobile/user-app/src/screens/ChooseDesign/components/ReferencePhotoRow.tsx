import { Image, ScrollView, type ImageSourcePropType } from 'react-native';
import { PressableScale } from '../../../components/common';
import { DashedTile } from '../../../components/booking';
import { brand, colors, createStyles } from '../../../theme';

type Props = {
  photos: { id: string; image: ImageSourcePropType; label: string }[];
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
        accessibilityLabel="Upload a reference photo"
        iconSize={28}
        strokeWidth={1.8}
        animateIcon
        onPress={onUpload}
        style={[styles.tile, styles.upload]}
      />
      {photos.map(photo => {
        const selected = photo.id === selectedId;
        return (
          <PressableScale
            key={photo.id}
            onPress={() => onSelect(photo.id)}
            accessibilityRole="radio"
            accessibilityLabel={photo.label}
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
  scroll: { marginHorizontal: -s(14) },
  content: { gap: s(10), paddingHorizontal: s(14) },
  tile: { width: s(86), height: s(96), borderRadius: s(12) },
  upload: { borderRadius: s(12) },
  photo: { overflow: 'hidden', borderWidth: 2.5, borderColor: colors.transparent, backgroundColor: brand.chipTile },
  selected: { borderColor: brand.magenta },
  image: { width: '100%', height: '100%' },
}));
