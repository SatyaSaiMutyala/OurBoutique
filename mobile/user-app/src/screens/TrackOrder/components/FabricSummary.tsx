import { Image, View, type ImageSourcePropType } from 'react-native';
import { AppText, Icon } from '../../../components/common';
import { brand, createStyles } from '../../../theme';

type Props = { photos: ImageSourcePropType[]; lines: string[]; verifiedLabel: string };

/** Fabric thumbnails + description inside the "Your fabric" card. */
export function FabricSummary({ photos, lines, verifiedLabel }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      {photos.map((src, i) => (
        <Image key={i} source={src} style={styles.photo} resizeMode="cover" accessibilityLabel={`Fabric photo ${i + 1}`} />
      ))}
      <View style={styles.text}>
        {lines.map(line => (
          <AppText key={line} size={13.5} lineHeight={19.5} color={brand.text}>
            {line}
          </AppText>
        ))}
        <View style={styles.verified}>
          <Icon name="shieldCheck" size={14} color="success" strokeWidth={2} />
          <AppText size={12.5} lineHeight={19.5} weight="semibold" color="success">
            {verifiedLabel}
          </AppText>
        </View>
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
  photo: { width: s(64), height: s(64), borderRadius: s(12), borderWidth: 1, borderColor: brand.cardBorder },
  text: { flex: 1, minWidth: 0 },
  verified: { flexDirection: 'row', alignItems: 'center', gap: s(4), marginTop: s(2) },
}));
