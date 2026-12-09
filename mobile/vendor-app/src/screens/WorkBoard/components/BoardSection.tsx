import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AppText } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import { ResponsiveGrid } from '../../../components/layout';
import { useResponsive } from '../../../hooks/useResponsive';
import { colors, createStyles } from '../../../theme';

type Props = {
  title: string;
  count: number;
  dotColor: string;
  /** Optional pill next to the title (e.g. "Awaiting payment"). */
  badge?: ReactNode;
  animateIndex: number;
  /** Rows; each row draws its own top divider. */
  children: ReactNode[];
};

const COLUMNS = { phone: 1, tablet: 2 } as const;

/** Work-board column rendered as a white band: dot · title · count, then order rows. */
export function BoardSection({ title, count, dotColor, badge, animateIndex, children }: Props) {
  const styles = useStyles();
  const { select } = useResponsive();
  const columns = select<number>(COLUMNS);
  return (
    <FadeInUp index={animateIndex} style={styles.section}>
      <View style={styles.header} accessibilityRole="header">
        <View style={[styles.dot, { backgroundColor: dotColor }]} />
        <AppText size={14} weight="bold" style={styles.title} numberOfLines={1}>
          {title}
        </AppText>
        {badge}
        <AppText size={12} weight="bold" color="textMuted">
          {count}
        </AppText>
      </View>
      <ResponsiveGrid columns={columns} key={columns}>
        {children.map((row, i) => (
          <View key={i} style={[styles.cell, i % columns !== 0 && styles.colDivider]}>
            {row}
          </View>
        ))}
      </ResponsiveGrid>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  section: { marginTop: s(8), backgroundColor: colors.surface },
  header: { flexDirection: 'row', alignItems: 'center', gap: s(8), paddingVertical: s(10), paddingHorizontal: s(16) },
  dot: { width: s(8), height: s(8), borderRadius: s(4) },
  title: { flex: 1 },
  cell: { flex: 1 },
  colDivider: { borderLeftWidth: 1, borderLeftColor: colors.border },
}));
