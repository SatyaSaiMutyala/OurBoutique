import { FadeInUp } from '../../../components/animations';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { ResponsiveGrid } from '../../../components/layout';
import { accountShortcuts, type AccountShortcutKey } from '../../../data/account';
import { brand, createStyles } from '../../../theme';

/** Orders · Sizes · Saved · Rewards: soft lavender / pink tiles with plum icons. */
export function AccountShortcuts({ onPress }: { onPress: (key: AccountShortcutKey) => void }) {
  const styles = useStyles();
  return (
    <ResponsiveGrid columns={4} gap={8}>
      {accountShortcuts.map((item, i) => (
        <FadeInUp key={item.key} index={i + 1}>
          <PressableScale
            onPress={() => onPress(item.key)}
            accessibilityLabel={item.label}
            style={[styles.tile, { backgroundColor: i % 2 === 0 ? brand.lavenderCard : brand.pinkCard }]}
          >
            <Icon name={item.icon} size={26} color={brand.plum} strokeWidth={1.8} />
            <AppText size={12.5} weight="semibold" color={brand.text} align="center" numberOfLines={1}>
              {item.label}
            </AppText>
          </PressableScale>
        </FadeInUp>
      ))}
    </ResponsiveGrid>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  tile: {
    alignItems: 'center',
    gap: s(6),
    paddingTop: s(12),
    paddingBottom: s(10),
    paddingHorizontal: s(4),
    borderRadius: s(14),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    ...shadows.brandCard,
  },
}));
