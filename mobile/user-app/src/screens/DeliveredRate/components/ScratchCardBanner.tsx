import { View } from 'react-native';
import { Bob } from '../../../components/animations';
import { AppText, GradientView, Icon, IconTile, PressableScale } from '../../../components/common';
import { brand, brandGradients, createStyles } from '../../../theme';

type Props = { title: string; subtitle: string; onView: () => void };

/** Lavender reward card: gift tile · "You won a scratch card!" · View →. */
export function ScratchCardBanner({ title, subtitle, onView }: Props) {
  const styles = useStyles();
  return (
    <GradientView gradient={brandGradients.promoLavender} style={styles.root}>
      <Bob>
        <IconTile icon="gift" size={44} radius={13} iconSize={24} tint="white" iconColor={brand.magenta} strokeWidth={1.8} />
      </Bob>
      <View style={styles.text}>
        <AppText family="serif" size={16.5} weight="bold" color={brand.heading}>
          {title}
        </AppText>
        <AppText size={12.5} color={brand.textMuted}>
          {subtitle}
        </AppText>
      </View>
      <PressableScale onPress={onView} accessibilityLabel="View scratch card" hitSlop={10} style={styles.view}>
        <AppText size={14} weight="semibold" color={brand.magenta}>
          View
        </AppText>
        <Icon name="arrowRight" size={16} color={brand.magenta} strokeWidth={2.2} />
      </PressableScale>
    </GradientView>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingVertical: s(12), paddingHorizontal: s(14), borderRadius: s(16), borderWidth: 1, borderColor: brand.cardBorder },
  text: { flex: 1, minWidth: 0 },
  view: { flexDirection: 'row', alignItems: 'center', gap: s(4), padding: s(4) },
}));
