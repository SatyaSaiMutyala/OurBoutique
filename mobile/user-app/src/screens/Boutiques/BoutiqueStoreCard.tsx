import { Image, View } from 'react-native';
import { LocationLine, PillButton, RatingLine, TagChip } from '../../components/brand';
import { AppText, PressableScale } from '../../components/common';
import { brand, createStyles } from '../../theme';
import type { Boutique } from '../../types/models';

/** Store card: photo (offer ribbon) · name · ★ rating · 📍 area & distance · tags · outline "Explore Store →". */
export function BoutiqueStoreCard({ boutique: b, onOpen }: { boutique: Boutique; onOpen: () => void }) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <PressableScale onPress={onOpen} accessibilityLabel={`Open ${b.name}`} style={styles.photoWrap}>
        <Image source={b.image} style={styles.photo} resizeMode="cover" />
        {b.offer ? (
          <View style={styles.ribbon}>
            <AppText size={10.5} weight="bold" color="white" align="center" maxFontSizeMultiplier={1.1}>
              {b.offer.toUpperCase()}
            </AppText>
          </View>
        ) : null}
      </PressableScale>
      <View style={styles.info}>
        <AppText size={16.5} weight="bold" color={brand.heading} onPress={onOpen}>
          {b.name}
        </AppText>
        <RatingLine rating={b.rating} reviews={b.reviews} size={13.5} />
        <LocationLine size={13}>{`${b.area} · ${b.distanceKm.toFixed(1)} km`}</LocationLine>
        <View style={styles.tags}>
          {b.fastrack ? <TagChip label="⚡ Fastrack" /> : null}
          {b.tags.map(t => (
            <TagChip key={t} label={t} />
          ))}
        </View>
        <PillButton title="Explore Store" variant="outline" size="sm" accessibilityLabel={`Explore ${b.name} store`} onPress={onOpen} style={styles.cta} />
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  card: {
    flex: 1,
    flexDirection: 'row',
    gap: s(12),
    padding: s(12),
    borderRadius: s(16),
    backgroundColor: brand.lavenderCard,
    borderWidth: 1,
    borderColor: brand.cardBorder,
    ...shadows.brandCard,
  },
  photoWrap: { width: s(96), minHeight: s(104), borderRadius: s(12), overflow: 'hidden', backgroundColor: brand.chipTile },
  photo: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  ribbon: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingVertical: s(3), backgroundColor: brand.magenta },
  info: { flex: 1, minWidth: 0, gap: s(4) },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: s(6), marginTop: s(2) },
  cta: { marginTop: s(6) },
}));
