import { useState } from 'react';
import { Image, View } from 'react-native';
import { AppText, Button, InfoBanner } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, ResponsiveGrid, Screen, StickyFooter } from '../../components/layout';
import { partner } from '../../data/partner';
import { usePartner } from '../../store';
import { pickPhotos } from '../../utils/pickPhotos';
import type { RootStackScreenProps } from '../../navigation/types';
import { colors, createStyles } from '../../theme';

/** Photos added in one go. */
const MAX_PER_PICK = 10;

/** Shop gallery (Store → "Shop gallery"): the photos customers see; the partner adds more from the phone. */
export default function ShopGalleryScreen(_props: RootStackScreenProps<'ShopGallery'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { gallery, addGalleryPhotos } = usePartner();
  const [uploading, setUploading] = useState(false);

  const add = async () => {
    if (uploading) return;
    const { photos, error } = await pickPhotos(MAX_PER_PICK);
    if (error) return showSnackbar({ message: error, type: 'error' });
    if (!photos.length) return;
    setUploading(true);
    const { added, error: failed } = await addGalleryPhotos(photos);
    setUploading(false);
    const addedText = added === 1 ? 'Photo added to your gallery' : `${added} photos added to your gallery`;
    // Some may have gone up before one failed: say both.
    if (failed) return showSnackbar({ message: added ? `${addedText} · ${failed}` : failed, type: 'error' });
    showSnackbar({ message: addedText, type: 'success' });
  };

  return (
    <Screen
      header={<GradientHeader title="Shop gallery" subtitle={`${gallery.length} photos · visible to customers`} />}
      footer={
        <StickyFooter>
          <Button title="Add photos" variant="outline" iconLeft="image" onPress={add} loading={uploading} />
        </StickyFooter>
      }
    >
      <InfoBanner tone="tip" icon="image" message={`Customers see these photos on ${partner.boutiqueName}’s page`} />
      <View style={styles.band}>
        <ResponsiveGrid columns={{ phone: 3, tablet: 4, largeTablet: 6 }} gap={8} rowGap={12}>
          {gallery.map((photo, i) => (
            <FadeInUp key={photo.id} index={Math.min(i + 1, 9)}>
              <Image source={photo.source} style={styles.photo} resizeMode="cover" accessibilityLabel={photo.caption} />
              <AppText size={11.5} color="textMuted" numberOfLines={1} style={styles.caption}>
                {photo.caption}
              </AppText>
            </FadeInUp>
          ))}
        </ResponsiveGrid>
      </View>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  band: { marginTop: s(8), paddingVertical: s(14), paddingHorizontal: s(16), backgroundColor: colors.surface },
  photo: { width: '100%', aspectRatio: 1, borderRadius: s(12), backgroundColor: colors.surfaceMuted },
  caption: { marginTop: s(4) },
}));
