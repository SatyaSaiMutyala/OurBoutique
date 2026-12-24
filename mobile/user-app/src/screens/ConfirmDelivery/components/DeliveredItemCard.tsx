import { Image, View, type ImageSourcePropType } from 'react-native';
import { BrandCard } from '../../../components/brand';
import { AppText, Icon } from '../../../components/common';
import { brand, createStyles } from '../../../theme';

type Props = { image: ImageSourcePropType; title: string; subtitle: string; deliveredBy: string };

/** Order photo · serif title · people / fabric line · "Delivered by …" pink tag. */
export function DeliveredItemCard({ image, title, subtitle, deliveredBy }: Props) {
  const styles = useStyles();
  return (
    <BrandCard style={styles.root}>
      <Image source={image} style={styles.photo} resizeMode="cover" accessibilityLabel={title} />
      <View style={styles.text}>
        <AppText family="serif" size={18} weight="bold" color={brand.heading}>
          {title}
        </AppText>
        <AppText size={13} color={brand.textMuted} style={styles.subtitle}>
          {subtitle}
        </AppText>
        <View style={styles.tag}>
          <Icon name="truck" size={13} color={brand.tagText} strokeWidth={2.1} />
          <AppText size={12} weight="semibold" color={brand.tagText}>
            {`Delivered by ${deliveredBy}`}
          </AppText>
        </View>
      </View>
    </BrandCard>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flexDirection: 'row', gap: s(12), padding: s(12) },
  photo: { width: s(76), height: s(88), borderRadius: s(12) },
  text: { flex: 1, minWidth: 0 },
  subtitle: { marginTop: s(2) },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: s(5),
    minHeight: s(24),
    marginTop: s(8),
    paddingHorizontal: s(10),
    borderRadius: 999,
    backgroundColor: brand.tagBg,
  },
}));
