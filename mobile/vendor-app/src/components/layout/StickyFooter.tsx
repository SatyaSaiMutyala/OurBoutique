import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, createStyles } from '../../theme';
import { AppText } from '../common';
import { ResponsiveContainer } from './ResponsiveContainer';

export type StickyFooterProps = {
  children: ReactNode;
  /** Optional summary on the left ("2 items · Sri Vani" / "₹1,400"). */
  caption?: string;
  value?: string;
  style?: StyleProp<ViewStyle>;
};

/** Bottom action bar with upward shadow; respects the home-indicator inset. */
export function StickyFooter({ children, caption, value, style }: StickyFooterProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingBottom: Math.max(insets.bottom, styles.minBottom.height) }, style]}>
      <ResponsiveContainer style={styles.row}>
        {caption || value ? (
          <View>
            {caption ? (
              <AppText size={12} color="textMuted">
                {caption}
              </AppText>
            ) : null}
            {value ? (
              <AppText size={20} weight="bold">
                {value}
              </AppText>
            ) : null}
          </View>
        ) : null}
        <View style={styles.action}>{children}</View>
      </ResponsiveContainer>
    </View>
  );
}

const useStyles = createStyles(({ s, shadows: sh }) => ({
  root: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: s(12),
    paddingHorizontal: s(16),
    ...sh.footer,
  },
  minBottom: { height: s(16) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(14) },
  action: { flex: 1 },
}));
