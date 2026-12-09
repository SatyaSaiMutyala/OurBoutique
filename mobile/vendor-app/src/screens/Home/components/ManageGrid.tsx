import { createStyles } from '../../../theme';
import { AppText, IconTile, PressableScale, Section, type IconName } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import { ResponsiveGrid } from '../../../components/layout';

export type ManageTile = {
  key: string;
  /** Two-line caption as in the design ("New\norders"). */
  label: string;
  icon: IconName;
  badge?: number;
  onPress: () => void;
};

/** "Manage" shortcuts: 4 columns on phones, 8 on tablets. */
export function ManageGrid({ tiles }: { tiles: ManageTile[] }) {
  const styles = useStyles();
  return (
    <Section title="Manage" animateIndex={0}>
      <ResponsiveGrid columns={{ phone: 4, tablet: 8 }} rowGap={18}>
        {tiles.map((tile, i) => (
          <FadeInUp key={tile.key} index={i + 1}>
            <PressableScale onPress={tile.onPress} accessibilityLabel={tile.label.replace('\n', ' ')} style={styles.tile}>
              <IconTile icon={tile.icon} size={50} radius={16} iconSize={24} badge={tile.badge ? tile.badge : undefined} />
              <AppText size={12} weight="semibold" align="center" lineHeight={14.4}>
                {tile.label}
              </AppText>
            </PressableScale>
          </FadeInUp>
        ))}
      </ResponsiveGrid>
    </Section>
  );
}

const useStyles = createStyles(({ s }) => ({
  tile: { alignItems: 'center', gap: s(7) },
}));
