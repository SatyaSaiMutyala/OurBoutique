import { Image, View, type ImageSourcePropType } from 'react-native';
import { colors, createStyles, type GradientDef } from '../../../theme';
import { GradientView, Icon } from '../../../components/common';
import type { KycDocument } from '../../../data/onboarding';

/** linear-gradient(180deg,#FDE9D8,#FFFFFF 45%,#E7F3E8) — Aadhaar card illustration. */
const ID_CARD_GRADIENT: GradientDef = {
  colors: [colors.onbIdPeach, colors.white, colors.onbIdMint],
  locations: [0, 0.45, 1],
  angle: 180,
};

type Props = { kind: KycDocument['thumbnail']; image?: ImageSourcePropType; label: string };

/** 52×40 document preview: drawn ID card, shop photo, or dashed camera placeholder. */
export function KycThumbnail({ kind, image, label }: Props) {
  const styles = useStyles();
  if (kind === 'photo' && image) {
    return <Image source={image} style={styles.box} resizeMode="cover" accessibilityLabel={label} />;
  }
  if (kind === 'idCard') {
    return (
      <View accessible accessibilityRole="image" accessibilityLabel="Aadhaar card" style={styles.cardBorder}>
        <GradientView gradient={ID_CARD_GRADIENT} style={styles.card}>
          <View style={styles.photo} />
          <View style={styles.lines}>
            <View style={styles.line} />
            <View style={[styles.line, styles.lineShort]} />
          </View>
        </GradientView>
      </View>
    );
  }
  return (
    <View style={[styles.box, styles.empty]}>
      <Icon name="camera" size={18} color="primary" strokeWidth={1.8} />
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  box: { width: s(52), height: s(40), borderRadius: s(8) },
  cardBorder: { width: s(52), height: s(40), borderRadius: s(8), borderWidth: 1, borderColor: colors.borderStrong, overflow: 'hidden' },
  card: { flex: 1, flexDirection: 'row', padding: s(4), gap: s(3) },
  photo: { width: s(12), height: s(16), borderRadius: s(2), backgroundColor: colors.onbIdPhoto },
  lines: { flex: 1, gap: s(2), paddingTop: s(2) },
  line: { height: s(2), backgroundColor: colors.onbIdLine },
  lineShort: { width: '70%' },
  empty: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.borderDashed, alignItems: 'center', justifyContent: 'center' },
}));
