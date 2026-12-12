import { useCallback, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  StatusBar,
  View,
  type ListRenderItem,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, IconButton } from '../../../components/common';
import type { GalleryPhoto } from '../../../data/boutiqueGallery';
import { useResponsive } from '../../../hooks/useResponsive';
import { colors, createStyles } from '../../../theme';

type Props = {
  photos: GalleryPhoto[];
  /** Photo shown first (the tapped tile). */
  initialIndex: number;
  boutiqueName: string;
  onClose: () => void;
};

/** Full-screen photo viewer background (the only non-token colour on this screen). */
const VIEWER_BLACK = '#000000';

const ORIENTATIONS = ['portrait', 'portrait-upside-down', 'landscape', 'landscape-left', 'landscape-right'] as const;

/**
 * Full-screen, swipeable photo viewer (black, `contain` images, horizontal paging).
 * Mount it only while open; it starts at `initialIndex`.
 * Android back closes it; it re-pages to the current photo on rotation / width changes.
 */
export function PhotoViewer({ photos, initialIndex, boutiqueName, onClose }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { width, height, s } = useResponsive();
  const clamp = useCallback((i: number) => Math.min(Math.max(i, 0), photos.length - 1), [photos.length]);
  const [index, setIndex] = useState(() => clamp(initialIndex));

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width > 0) setIndex(clamp(Math.round(e.nativeEvent.contentOffset.x / width)));
  };

  const getItemLayout = useCallback(
    (_: ArrayLike<GalleryPhoto> | null | undefined, i: number) => ({
      length: width,
      offset: width * i,
      index: i,
    }),
    [width],
  );

  const renderItem: ListRenderItem<GalleryPhoto> = ({ item, index: i }) => (
    <View style={[styles.page, { width, height }]}>
      <Image
        source={item.source}
        style={styles.image}
        resizeMode="contain"
        accessibilityLabel={`${item.caption}, photo ${i + 1} of ${photos.length}`}
      />
    </View>
  );

  const current = photos[index];

  return (
    <Modal
      visible
      testID="photo-viewer"
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
      supportedOrientations={[...ORIENTATIONS]}
    >
      <StatusBar barStyle="light-content" />
      <View style={styles.root} accessibilityViewIsModal>
        <FlatList
          // Re-mount on rotation / split-screen so paging re-aligns on the photo being viewed.
          key={`${width}x${height}`}
          data={photos}
          keyExtractor={p => p.id}
          renderItem={renderItem}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={index}
          getItemLayout={getItemLayout}
          initialNumToRender={3}
          windowSize={3}
          onMomentumScrollEnd={onMomentumScrollEnd}
          testID="photo-viewer-list"
        />

        <View
          style={[
            styles.topBar,
            {
              paddingTop: insets.top + s(8),
              paddingLeft: insets.left + s(12),
              paddingRight: insets.right + s(12),
            },
          ]}
        >
          <IconButton icon="close" accessibilityLabel="Close photo" onPress={onClose} />
          <View style={styles.titles}>
            <AppText size={15} weight="bold" color="white" align="center" numberOfLines={1}>
              {boutiqueName}
            </AppText>
            <AppText size={12} color="white70" align="center" accessibilityLabel={`Photo ${index + 1} of ${photos.length}`}>
              {`${index + 1} / ${photos.length}`}
            </AppText>
          </View>
          {/* Balances the close button so the title stays centred. */}
          <View style={styles.spacer} />
        </View>

        {current ? (
          <View
            style={[
              styles.bottomBar,
              {
                paddingBottom: insets.bottom + s(12),
                paddingLeft: insets.left + s(16),
                paddingRight: insets.right + s(16),
              },
            ]}
            pointerEvents="none"
          >
            <AppText size={13} color="white85" align="center" numberOfLines={2}>
              {current.caption}
            </AppText>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flex: 1, backgroundColor: VIEWER_BLACK },
  page: { alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: s(8),
    backgroundColor: colors.scrim,
  },
  titles: { flex: 1, paddingHorizontal: s(8) },
  spacer: { width: s(38) },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: s(10),
    backgroundColor: colors.scrim,
  },
}));
