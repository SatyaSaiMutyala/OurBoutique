import { View } from 'react-native';
import { brand, createStyles } from '../../theme';
import { AppText } from '../common/AppText';
import { Icon } from '../common/Icon';
import { PressableScale } from '../common/PressableScale';

export type SectionTitleProps = { title: string; onViewAll?: () => void; viewAllLabel?: string };

/** Serif section title with a magenta "View All →". */
export function SectionTitle({ title, onViewAll, viewAllLabel = 'View All' }: SectionTitleProps) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <AppText family="serif" size={19.5} weight="bold" color={brand.heading} letterSpacing={-0.2} numberOfLines={1} accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
      {onViewAll ? (
        <PressableScale onPress={onViewAll} accessibilityLabel={`${viewAllLabel} — ${title}`} hitSlop={8} style={styles.link}>
          <AppText size={15} weight="semibold" color={brand.magenta}>
            {viewAllLabel}
          </AppText>
          <Icon name="arrowRight" size={18} color={brand.magenta} strokeWidth={2.2} />
        </PressableScale>
      ) : null}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: s(12), marginBottom: s(12) },
  title: { flexShrink: 1 },
  link: { flexDirection: 'row', alignItems: 'center', gap: s(6) },
}));
