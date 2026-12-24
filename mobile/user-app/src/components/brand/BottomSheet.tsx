import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../../hooks/useResponsive';
import { brand, colors, createStyles } from '../../theme';
import { AppText } from '../common/AppText';
import { IconButton } from '../common/IconButton';
import { ResponsiveContainer } from '../layout/ResponsiveContainer';

export type BottomSheetProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Pinned action row under the scrolling content. */
  footer?: ReactNode;
};

/** Modal bottom sheet of the redesign: scrim, white rounded sheet, serif title, ✕. */
export function BottomSheet({ open, title, onClose, children, footer }: BottomSheetProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { height } = useResponsive();
  const bottom = Math.max(insets.bottom, styles.minBottom.height);
  return (
    <Modal visible={open} transparent animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Dismiss" />
        <View style={[styles.sheet, { maxHeight: height * 0.85 }]} accessibilityViewIsModal>
          <ResponsiveContainer style={styles.shrink}>
            <View style={styles.handle} />
            <View style={styles.head}>
              <AppText family="serif" weight="bold" size={20} color={brand.heading} style={styles.title} accessibilityRole="header">
                {title}
              </AppText>
              <IconButton icon="close" accessibilityLabel="Close" variant="plain" color={brand.text} size={40} iconSize={22} onPress={onClose} />
            </View>
            <KeyboardAwareScrollView
              style={styles.shrink}
              contentContainerStyle={[styles.body, footer ? null : { paddingBottom: bottom }]}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {children}
            </KeyboardAwareScrollView>
            {footer ? <View style={[styles.footer, { paddingBottom: bottom }]}>{footer}</View> : null}
          </ResponsiveContainer>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.scrim },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: s(22), borderTopRightRadius: s(22) },
  shrink: { flexShrink: 1 },
  handle: { alignSelf: 'center', width: s(40), height: s(4), borderRadius: s(2), backgroundColor: brand.divider, marginTop: s(8) },
  head: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingTop: s(8), paddingRight: s(10), paddingBottom: s(6), paddingLeft: s(18) },
  title: { flex: 1 },
  body: { paddingTop: s(4), paddingHorizontal: s(18), paddingBottom: s(14) },
  footer: { flexDirection: 'row', gap: s(10), paddingTop: s(12), paddingHorizontal: s(18), borderTopWidth: 1, borderTopColor: brand.divider },
  minBottom: { height: s(14) },
}));
