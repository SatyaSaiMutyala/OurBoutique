import type { ReactNode } from 'react';
import { View } from 'react-native';
import { brand, createStyles } from '../../theme';
import { AppText } from '../common/AppText';
import { Icon, type IconName } from '../common/Icon';

/** Centred empty / not-found message: round icon, serif title, text and an action. */
export function EmptyState({ icon, title, message, children }: { icon: IconName; title: string; message: string; children?: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <View style={styles.disc}>
        <Icon name={icon} size={30} color={brand.plum} strokeWidth={1.8} />
      </View>
      <AppText family="serif" weight="bold" size={20} color={brand.heading} align="center" accessibilityRole="header">
        {title}
      </AppText>
      <AppText size={14} color={brand.textMuted} align="center">
        {message}
      </AppText>
      {children ? <View style={styles.action}>{children}</View> : null}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { alignItems: 'center', gap: s(12), paddingVertical: s(40), paddingHorizontal: s(24) },
  disc: { width: s(64), height: s(64), borderRadius: s(32), backgroundColor: brand.chipTile, alignItems: 'center', justifyContent: 'center' },
  action: { alignItems: 'center' },
}));
