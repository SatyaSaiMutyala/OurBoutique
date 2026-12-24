import { Image, View } from 'react-native';
import { FadeInUp } from '../../../components/animations';
import { PressableScale } from '../../../components/common';
import type { GalleryPhoto } from '../../../data/boutiqueGallery';
import { useResponsive } from '../../../hooks/useResponsive';
import { brand, colors, createStyles } from '../../../theme';

/** Hairline gutter between tiles (explore-grid look), intentionally not scaled. */
const GUTTER = 2;

/** Edge-to-edge grid of reel-sized 9:16 tiles: 3 columns on phones, 4 on tablets. A tile opens the viewer. */
export function PhotoGallery({ photos, onOpen }: { photos: GalleryPhoto[]; onOpen: (index: number) => void }) {
  const styles = useStyles();
  const { select } = useResponsive();
  const columns = select({ phone: 3, tablet: 4 });
  const rows: GalleryPhoto[][] = [];
  for (let i = 0; i < photos.length; i += columns) rows.push(photos.slice(i, i + columns));

  return (
    <View style={styles.grid} accessibilityLabel="Photos">
      {rows.map((row, r) => (
        <View key={`row-${r}`} style={styles.row}>
          {row.map((photo, c) => {
            const index = r * columns + c;
            return (
              <FadeInUp key={photo.id} index={Math.min(index, 9)} distance={10} style={styles.cell}>
                <PressableScale
                  onPress={() => onOpen(index)}
                  activeScale={0.98}
                  accessibilityRole="imagebutton"
                  accessibilityLabel={`Open photo ${index + 1} of ${photos.length}: ${photo.caption}`}
                  style={styles.tile}
                >
                  <Image source={photo.source} style={styles.image} resizeMode="cover" accessibilityLabel={photo.caption} />
                </PressableScale>
              </FadeInUp>
            );
          })}
          {/* Keep the last row's tiles the same width as the full rows. */}
          {Array.from({ length: columns - row.length }, (_, i) => (
            <View key={`pad-${i}`} style={styles.cell} />
          ))}
        </View>
      ))}
    </View>
  );
}

const useStyles = createStyles(() => ({
  grid: { gap: GUTTER, backgroundColor: colors.surface },
  row: { flexDirection: 'row', gap: GUTTER },
  cell: { flex: 1 },
  tile: { aspectRatio: 9 / 16, backgroundColor: brand.chipTile, overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
}));
