import { useState } from 'react';
import { View } from 'react-native';
import { PillButton } from '../../../components/brand';
import { AppText, Icon, PressableScale, Section, TextField } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { useBooking } from '../../../store';
import { brand, colors, createStyles } from '../../../theme';
import { formatINR } from '../../../utils/format';

/** Coupon code + Apply; once applied shows the saving (or that it no longer applies) + Remove. */
export function CouponSection({ animateIndex }: { animateIndex: number }) {
  const styles = useStyles();
  const { draft, summary, applyCoupon, removeCoupon } = useBooking();
  const { showSnackbar } = useSnackbar();
  const [code, setCode] = useState('');
  const { coupon, quote } = summary;
  const saving = quote.discount > 0;

  const [checking, setChecking] = useState(false);
  const apply = async () => {
    if (checking) return;
    setChecking(true);
    const error = await applyCoupon(code);
    setChecking(false);
    if (error) {
      showSnackbar({ message: error, type: 'error' });
      return;
    }
    showSnackbar({ message: `${code.trim().toUpperCase()} applied`, type: 'success' });
    setCode('');
  };

  return (
    <Section title="Coupon" animateIndex={animateIndex}>
      {draft.couponCode ? (
        <View style={[styles.applied, saving && styles.saving]}>
          <Icon name={saving ? 'check' : 'info'} size={20} color={saving ? 'success' : 'warning'} strokeWidth={2.4} />
          <View style={styles.text}>
            <AppText size={14.5} weight="bold" letterSpacing={1}>
              {draft.couponCode}
            </AppText>
            <AppText size={12.5} weight="semibold" color={saving ? 'success' : 'warning'}>
              {saving ? `You save ${formatINR(quote.discount)}${coupon ? ` · ${coupon.description}` : ''}` : 'Not applicable to this order'}
            </AppText>
          </View>
          <PressableScale
            onPress={() => {
              removeCoupon();
              showSnackbar({ message: 'Coupon removed', type: 'success' });
            }}
            accessibilityLabel={`Remove coupon ${draft.couponCode}`}
            hitSlop={10}
          >
            <AppText size={13} weight="bold" color={brand.magenta}>
              Remove
            </AppText>
          </PressableScale>
        </View>
      ) : (
        <View style={styles.row}>
          <TextField
            value={code}
            onChangeText={text => setCode(text.toUpperCase())}
            placeholder="Enter code (e.g. FIRST100)"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={20}
            returnKeyType="go"
            onSubmitEditing={apply}
            accessibilityLabel="Coupon code"
            containerStyle={styles.text}
            style={styles.input}
          />
          <PillButton title="Apply" variant="outline" icon={null} height={44} onPress={apply} />
        </View>
      )}
    </Section>
  );
}

const useStyles = createStyles(({ s }) => ({
  applied: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(12),
    paddingHorizontal: s(14),
    borderRadius: s(12),
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderDashed,
    backgroundColor: colors.white,
  },
  saving: { borderColor: colors.success, backgroundColor: colors.promoTint },
  text: { flex: 1, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(10) },
  input: { borderRadius: 999, paddingHorizontal: s(16) },
}));
