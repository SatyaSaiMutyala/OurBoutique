import { View } from 'react-native';
import { brand, createStyles } from '../../theme';
import { PillButton } from '../brand';
import { AppText, Icon } from '../common';

export type PayButtonProps = {
  title: string;
  onPress: () => void;
  /** Small trust line under the button. */
  caption?: string;
};

/** Plum pill payment CTA (lock icon, shine) + "100% secure" caption. */
export function PayButton({ title, onPress, caption = '100% secure · Powered by Razorpay' }: PayButtonProps) {
  const styles = useStyles();
  return (
    <View>
      <PillButton title={title} onPress={onPress} fullWidth size="lg" leadingIcon="lock" shine />
      <View style={styles.caption}>
        <Icon name="shieldCheck" size={13} color="success" strokeWidth={2} />
        <AppText size={11.5} color={brand.textMuted}>
          {caption}
        </AppText>
      </View>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  caption: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: s(6), marginTop: s(8) },
}));
