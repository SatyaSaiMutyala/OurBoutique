import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { brand, colors, createStyles } from '../../theme';
import { PillButton } from '../brand/PillButton';
import { AppText, IconTile, type IconName } from '../common';
import { ResponsiveContainer } from '../layout/ResponsiveContainer';

export type ConfirmSheetProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  icon?: IconName;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * In-app bottom sheet asking the customer to confirm a destructive action (cancel booking, …).
 * Used instead of `Alert.alert` so it looks the same on iOS and Android.
 */
export function ConfirmSheet({ visible, title, message, confirmLabel, cancelLabel = 'Go back', icon = 'info', onConfirm, onCancel }: ConfirmSheetProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onCancel}>
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityRole="button" accessibilityLabel="Dismiss" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, styles.minBottom.height) }]} accessibilityViewIsModal>
          <ResponsiveContainer>
            <View style={styles.handle} />
            <View style={styles.head}>
              <IconTile icon={icon} radius={15} iconSize={24} tint={brand.chipTile} iconColor={brand.plum} />
              <View style={styles.text}>
                <AppText family="serif" size={21} weight="bold" color={brand.heading}>
                  {title}
                </AppText>
                <AppText size={14} lineHeight={20} color={brand.textMuted} style={styles.message}>
                  {message}
                </AppText>
              </View>
            </View>
            <View style={styles.actions}>
              <PillButton title={cancelLabel} variant="outline" icon={null} size="lg" paddingHorizontal={10} onPress={onCancel} style={styles.action} />
              <PillButton title={confirmLabel} icon={null} size="lg" paddingHorizontal={10} onPress={onConfirm} style={styles.action} />
            </View>
          </ResponsiveContainer>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.scrim },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: s(24),
    borderTopRightRadius: s(24),
    paddingTop: s(10),
    paddingHorizontal: s(16),
  },
  minBottom: { height: s(16) },
  handle: { alignSelf: 'center', width: s(40), height: s(4), borderRadius: s(2), backgroundColor: brand.stepLine },
  head: { flexDirection: 'row', gap: s(14), marginTop: s(18) },
  text: { flex: 1 },
  message: { marginTop: s(4) },
  actions: { flexDirection: 'row', gap: s(10), marginTop: s(22) },
  action: { flex: 1 },
}));
