import { Image, View, type ImageSourcePropType } from 'react-native';
import { createStyles } from '../../../theme';
import { AppText } from '../../../components/common';

type Props = { photos: ImageSourcePropType[]; lines: string[]; verifiedLabel: string };

/** Fabric thumbnails + description inside the "Your fabric" section (design 13). */
export function FabricSummary({ photos, lines, verifiedLabel }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      {photos.map((src, i) => (
        <Image key={i} source={src} style={styles.photo} resizeMode="cover" accessibilityIgnoresInvertColors />
      ))}
      <View style={styles.text}>
        {lines.map(line => (
          <AppText key={line} size={13} lineHeight={19.5} color="textBody">
            {line}
          </AppText>
        ))}
        <AppText size={13} lineHeight={19.5} weight="bold" color="success">
          {verifiedLabel}
        </AppText>
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', gap: s(10) },
  photo: { width: s(66), height: s(66), borderRadius: s(10) },
  text: { flex: 1 },
}));
