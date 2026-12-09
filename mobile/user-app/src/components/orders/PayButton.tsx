import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Icon, PressableScale, type IconName } from '../common';
import { Shine } from '../animations';

export type PayButtonProps = {
  title: string;
  onPress: () => void;
  icon?: IconName;
  /** Small trust line under the button. */
  caption?: string;
};

/** Solid purple payment CTA (design: #66288C, 54px, lock icon, shine) + "100% secure" caption. */
export function PayButton({ title, onPress, icon = 'lock', caption = '100% secure · Powered by Razorpay' }: PayButtonProps) {
  const styles = useStyles();
  return (
    <View>
      <PressableScale onPress={onPress} accessibilityLabel={title} style={styles.shadow}>
        <View style={styles.button}>
          <Icon name={icon} size={18} color="white" strokeWidth={2.2} />
          <AppText size={17} weight="bold" color="white" numberOfLines={1} style={styles.title}>
            {title}
          </AppText>
          <Shine />
        </View>
      </PressableScale>
      {caption ? (
        <View style={styles.caption}>
          <Icon name="shieldCheck" size={13} color="success" strokeWidth={2} />
          <AppText size={11.5} color="textMuted">
            {caption}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  shadow: {
    borderRadius: s(12),
    shadowColor: colors.purple,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: s(8) },
    shadowRadius: s(9),
    elevation: 6,
  },
  button: {
    height: s(54),
    borderRadius: s(12),
    backgroundColor: colors.purple,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: s(10),
    paddingHorizontal: s(16),
    overflow: 'hidden',
  },
  title: { flexShrink: 1 },
  caption: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: s(6), marginTop: s(8) },
}));
