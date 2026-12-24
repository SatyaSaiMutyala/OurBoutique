import { Image, View, type ImageSourcePropType } from 'react-native';
import { PRODUCT_LIMITS } from '../../contract';
import { colors, createStyles } from '../../theme';
import { pickPhotos, takePhoto, type PickResult } from '../../utils/pickPhotos';
import { AppText, Button, IconButton } from '../common';
import { useSnackbar } from '../feedback';
import { ResponsiveGrid } from '../layout';

export type ProductPhotosFieldProps = {
  photos: ImageSourcePropType[];
  onAdd: (photos: ImageSourcePropType[]) => void;
  onRemove: (index: number) => void;
};

/** Dress photos from the camera or gallery; the first one is the cover customers see. */
export function ProductPhotosField({ photos, onAdd, onRemove }: ProductPhotosFieldProps) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const left = PRODUCT_LIMITS.photos - photos.length;

  const add = async (pick: () => Promise<PickResult>) => {
    if (left <= 0) {
      showSnackbar({ message: `You can add up to ${PRODUCT_LIMITS.photos} photos · remove one first`, type: 'error' });
      return;
    }
    const { uris, error } = await pick();
    if (error) showSnackbar({ message: error, type: 'error' });
    else if (uris.length) onAdd(uris.map(uri => ({ uri })));
  };

  return (
    <View style={styles.root}>
      {photos.length ? (
        <ResponsiveGrid columns={{ phone: 3, tablet: 5 }} gap={10}>
          {photos.map((photo, i) => (
            <View key={i}>
              <Image source={photo} style={styles.photo} resizeMode="cover" accessibilityLabel={i === 0 ? 'Cover photo' : `Photo ${i + 1}`} />
              {i === 0 ? (
                <View style={styles.cover}>
                  <AppText size={10.5} weight="bold" color="white">
                    Cover
                  </AppText>
                </View>
              ) : null}
              <View style={styles.remove}>
                <IconButton icon="close" variant="white" size={26} iconSize={14} accessibilityLabel={`Remove photo ${i + 1}`} onPress={() => onRemove(i)} />
              </View>
            </View>
          ))}
        </ResponsiveGrid>
      ) : null}
      <View style={styles.actions}>
        <Button title="Camera" size="md" variant="outline" iconLeft="camera" fullWidth={false} style={styles.action} onPress={() => add(takePhoto)} />
        <Button title="Gallery" size="md" variant="outline" iconLeft="image" fullWidth={false} style={styles.action} onPress={() => add(() => pickPhotos(left))} />
      </View>
      <AppText size={12.5} color="textMuted">
        {photos.length} of {PRODUCT_LIMITS.photos} photos · the first one is the cover
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { gap: s(12) },
  photo: { width: '100%', aspectRatio: 0.8, borderRadius: s(12), backgroundColor: colors.surfaceMuted },
  cover: {
    position: 'absolute',
    left: s(6),
    bottom: s(6),
    paddingHorizontal: s(8),
    paddingVertical: s(3),
    borderRadius: s(10),
    backgroundColor: colors.primary,
  },
  remove: { position: 'absolute', top: s(6), right: s(6) },
  actions: { flexDirection: 'row', gap: s(10) },
  action: { flex: 1 },
}));
