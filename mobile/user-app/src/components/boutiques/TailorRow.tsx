import { Image, View } from 'react-native';
import { LocationLine, PillButton, RatingLine, TagChip, VerifiedLine } from '../brand';
import { AppText, PressableScale } from '../common';
import { brand, createStyles } from '../../theme';
import type { Boutique } from '../../types/models';
import { tailorPhoto } from '../../data/boutiques';

type Props = { boutique: Boutique; onOpen: () => void; onBook: () => void; /** Hairline above (every row but the first). */ divider?: boolean };

/** Tailor row: photo · name / ★ rating / 📍 area / 🛡 Verified Tailor / tags · plum "Book Now →". */
export function TailorRow({ boutique: b, onOpen, onBook, divider }: Props) {
  const styles = useStyles();
  return (
    <View style={[styles.row, divider && styles.divider]}>
      <PressableScale onPress={onOpen} accessibilityLabel={`Open ${b.name}`} style={styles.photoWrap}>
        <Image source={tailorPhoto(b)} style={styles.photo} resizeMode="cover" accessibilityLabel={`Tailor at ${b.name}`} />
      </PressableScale>
      <View style={styles.info}>
        <View style={styles.head}>
          <AppText size={17} weight="bold" color={brand.heading} onPress={onOpen} style={styles.name}>
            {b.name}
          </AppText>
          <PillButton title="Book Now" size="sm" fontSize={13} paddingHorizontal={12} accessibilityLabel={`Book Now at ${b.name}`} onPress={onBook} />
        </View>
        <RatingLine rating={b.rating} reviews={b.reviews} size={14} />
        <LocationLine size={13.5}>{`${b.area}, Hyderabad`}</LocationLine>
        <VerifiedLine size={13.5} />
        <View style={styles.tags}>
          {b.tags.map(t => (
            <TagChip key={t} label={t} />
          ))}
        </View>
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', gap: s(10), paddingVertical: s(12) },
  divider: { borderTopWidth: 1, borderTopColor: brand.divider },
  photoWrap: { width: s(96), minHeight: s(92), borderRadius: s(12), overflow: 'hidden', backgroundColor: brand.chipTile },
  photo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  info: { flex: 1, minWidth: 0, gap: s(3) },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: s(8) },
  name: { flex: 1, marginTop: s(2) },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: s(6), marginTop: s(4) },
}));
