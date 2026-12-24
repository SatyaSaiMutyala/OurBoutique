import { View } from 'react-native';
import { FadeInUp, PopIn } from '../../../components/animations';
import { PillButton } from '../../../components/brand';
import { AppText, Icon } from '../../../components/common';
import { brand, createStyles } from '../../../theme';

/** Empty state card: plum icon on a pink disc, serif line, plum pill CTA. */
export function EmptyOrders({ title, text, cta, onPress }: { title: string; text: string; cta: string; onPress: () => void }) {
  const styles = useStyles();
  return (
    <FadeInUp index={2}>
      <View style={styles.card}>
        <PopIn style={styles.disc}>
          <Icon name="bag" size={34} color={brand.plum} strokeWidth={1.7} />
        </PopIn>
        <AppText family="serif" size={20} weight="bold" color={brand.heading} align="center" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>
        <AppText size={13.5} lineHeight={19} color={brand.textMuted} align="center" style={styles.text}>
          {text}
        </AppText>
        <PillButton title={cta} onPress={onPress} />
      </View>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: {
    alignItems: 'center',
    marginTop: s(16),
    paddingVertical: s(28),
    paddingHorizontal: s(18),
    borderRadius: s(16),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    backgroundColor: brand.lavenderCard,
  },
  disc: { width: s(72), height: s(72), borderRadius: s(36), backgroundColor: brand.pinkCard, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: s(14) },
  text: { marginTop: s(6), marginBottom: s(16), maxWidth: s(280) },
}));
