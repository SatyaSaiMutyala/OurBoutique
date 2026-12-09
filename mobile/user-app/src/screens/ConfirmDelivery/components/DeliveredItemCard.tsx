import { Image, View, type ImageSourcePropType } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Tag } from '../../../components/common';

type Props = { image: ImageSourcePropType; title: string; subtitle: string; deliveredBy: string };

/** Order photo · title · people/fabric line · "Delivered by …" pill (design 14). */
export function DeliveredItemCard({ image, title, subtitle, deliveredBy }: Props) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <Image source={image} style={styles.photo} resizeMode="cover" accessibilityIgnoresInvertColors />
      <View style={styles.text}>
        <AppText size={16} weight="bold">
          {title}
        </AppText>
        <AppText size={13} color="textMuted" style={styles.subtitle}>
          {subtitle}
        </AppText>
        <Tag label={`Delivered by ${deliveredBy}`} tone="warning" icon="truck" style={styles.tag} />
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flexDirection: 'row', gap: s(12), paddingVertical: s(14), paddingHorizontal: s(16), backgroundColor: colors.surface },
  photo: { width: s(72), height: s(84), borderRadius: s(10) },
  text: { flex: 1 },
  subtitle: { marginTop: s(2) },
  tag: { marginTop: s(6), borderRadius: s(20), paddingHorizontal: s(9), paddingVertical: s(4) },
}));
