import { View } from 'react-native';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { brand, colors, createStyles } from '../../../theme';

/** Pink coupon card — tap saves the coupon for the review step. */
export function PromoStrip({ message, saved, onSave }: { message: string; saved: boolean; onSave: () => void }) {
  const styles = useStyles();
  return (
    <PressableScale onPress={onSave} accessibilityLabel={saved ? `Coupon saved. ${message}` : `Save coupon. ${message}`} style={styles.card}>
      <Icon name="tag" size={18} color={brand.magenta} strokeWidth={2} />
      <AppText size={13} weight="semibold" color={brand.plum} style={styles.text}>
        {message}
      </AppText>
      {saved ? (
        <View style={styles.saved}>
          <Icon name="check" size={14} color={colors.success} strokeWidth={2.4} />
          <AppText size={12} weight="bold" color="success">
            Saved
          </AppText>
        </View>
      ) : (
        <AppText size={12} weight="bold" color={brand.magenta}>
          Save
        </AppText>
      )}
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    marginTop: s(10),
    paddingVertical: s(10),
    paddingHorizontal: s(14),
    borderRadius: s(14),
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#E7A6CB',
    backgroundColor: brand.pinkCard,
  },
  text: { flex: 1 },
  saved: { flexDirection: 'row', alignItems: 'center', gap: s(4) },
}));
