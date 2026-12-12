import { Image, View } from 'react-native';
import { Icon, PressableScale } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import type { GalleryPhoto } from '../../../data/boutiqueGallery';
import { useResponsive } from '../../../hooks/useResponsive';
import { colors, createStyles } from '../../../theme';

type Props = {
  photos: GalleryPhoto[];
  onOpen: (index: number) => void;
};

/** Hairline gutter between tiles (explore-grid look), intentionally not scaled. */
const GUTTER = 2;
/** Reels size: tall 9:16 tiles. */
const TILE_ASPECT = 9 / 16;
/** Stagger only the first screenful; later tiles share the last delay. */
const MAX_STAGGER = 9;

/** Edge-to-edge explore-style grid: 3 columns on phones, 4 on tablets. */
export function PhotoGallery({ photos, onOpen }: Props) {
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
              <FadeInUp key={photo.id} index={Math.min(index, MAX_STAGGER)} distance={10} style={styles.cell}>
                <PressableScale
                  onPress={() => onOpen(index)}
                  activeScale={0.98}
                  accessibilityRole="imagebutton"
                  accessibilityLabel={`Open photo ${index + 1} of ${photos.length}: ${photo.caption}`}
                  style={styles.tile}
                >
                  <Image source={photo.source} style={styles.image} resizeMode="cover" accessibilityLabel={photo.caption} />
                  {photo.reel ? (
                    <View style={styles.badge} pointerEvents="none">
                      <Icon name="video" size={15} color="white" strokeWidth={2.2} />
                    </View>
                  ) : null}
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

const useStyles = createStyles(({ s }) => ({
  grid: { gap: GUTTER, backgroundColor: colors.surface },
  row: { flexDirection: 'row', gap: GUTTER },
  cell: { flex: 1 },
  tile: {
    aspectRatio: TILE_ASPECT,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    top: s(6),
    right: s(6),
    padding: s(3),
    borderRadius: s(6),
    backgroundColor: colors.scrim,
  },
}));
