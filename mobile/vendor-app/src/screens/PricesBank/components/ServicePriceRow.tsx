import { TextInput, View } from 'react-native';
import { colors, createStyles, fontFamilies } from '../../../theme';
import { AppText, PressableScale } from '../../../components/common';
import { ToggleSwitch } from '../../../components/onboarding';
import type { ServicePrice } from '../../../data/onboarding';
import { formatINR } from '../../../utils/format';

/** Longest price a partner can type (₹99,999). */
const MAX_PRICE_DIGITS = 5;

export type ServicePriceRowProps = {
  service: ServicePrice;
  editing: boolean;
  draft: string;
  onToggle: (enabled: boolean) => void;
  onStartEdit: () => void;
  onDraftChange: (digits: string) => void;
  onCommit: () => void;
};

/** Switch · service name · tappable price pill that turns into a numeric input. */
export function ServicePriceRow({ service, editing, draft, onToggle, onStartEdit, onDraftChange, onCommit }: ServicePriceRowProps) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <ToggleSwitch value={service.enabled} onValueChange={onToggle} accessibilityLabel={`Toggle ${service.name}`} />
      <AppText size={15} weight="semibold" color={service.enabled ? 'text' : 'textDisabled'} style={styles.name} numberOfLines={1}>
        {service.name}
      </AppText>
      {editing ? (
        <View style={[styles.pill, styles.pillEditing]}>
          <AppText size={15} weight="bold">
            ₹
          </AppText>
          <TextInput
            value={draft}
            onChangeText={text => onDraftChange(text.replace(/\D/g, '').slice(0, MAX_PRICE_DIGITS))}
            onSubmitEditing={onCommit}
            onBlur={onCommit}
            keyboardType="number-pad"
            returnKeyType="done"
            autoFocus
            selectTextOnFocus
            maxLength={MAX_PRICE_DIGITS}
            selectionColor={colors.accent}
            maxFontSizeMultiplier={1.3}
            accessibilityLabel={`${service.name} price`}
            style={styles.input}
          />
        </View>
      ) : (
        <PressableScale onPress={onStartEdit} accessibilityLabel={`Edit ${service.name} price, ${formatINR(service.price)}`} hitSlop={6} style={styles.pill}>
          <AppText size={15} weight="bold">
            {formatINR(service.price)}
          </AppText>
        </PressableScale>
      )}
    </View>
  );
}

const useStyles = createStyles(({ s, fs }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(10),
    paddingHorizontal: s(16),
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  name: { flex: 1 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: s(6),
    paddingHorizontal: s(12),
    borderRadius: s(8),
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.onbPricePill,
  },
  pillEditing: { borderColor: colors.accent, backgroundColor: colors.white },
  input: {
    minWidth: s(44),
    padding: 0,
    margin: 0,
    fontFamily: fontFamilies.bold,
    fontSize: fs(15),
    lineHeight: fs(20),
    color: colors.text,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
}));
