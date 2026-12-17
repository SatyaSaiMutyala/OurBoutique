import { Image, View } from 'react-native';
import { AppText, Button, InfoBanner } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, ResponsiveGrid, Screen, StickyFooter } from '../../components/layout';
import { galleryPhotos } from '../../data/store';
import { partner } from '../../data/partner';
import type { RootStackScreenProps } from '../../navigation/types';
import { colors, createStyles } from '../../theme';

/** Shop gallery (Store → "Shop gallery"): the photos customers see, read-only until uploads land with the backend. */
export default function ShopGalleryScreen(_props: RootStackScreenProps<'ShopGallery'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();

  return (
    <Screen
      header={<GradientHeader title="Shop gallery" subtitle={`${galleryPhotos.length} photos · visible to customers`} />}
      footer={
        <StickyFooter>
          <Button
            title="Add photos"
            variant="outline"
            iconLeft="camera"
            onPress={() => showSnackbar({ message: 'Adding photos comes with the live app · your current photos stay visible', type: 'info' })}
          />
        </StickyFooter>
      }
    >
      <InfoBanner tone="tip" icon="image" message={`Customers see these photos on ${partner.boutiqueName}’s page`} />
      <View style={styles.band}>
        <ResponsiveGrid columns={{ phone: 3, tablet: 4, largeTablet: 6 }} gap={8} rowGap={12}>
          {galleryPhotos.map((photo, i) => (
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
