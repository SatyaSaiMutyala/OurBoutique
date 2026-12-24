import { TextInput, View } from 'react-native';
import { colors, createStyles, fontFamilies } from '../../../theme';
import { AppText, PressableScale } from '../../../components/common';
import { ToggleSwitch } from '../../../components/onboarding';
import type { ServicePrice } from '../../../data/onboarding';
import { formatINR } from '../../../utils/format';

/** Longest price a partner can type (₹99,999). */
const MAX_PRICE_DIGITS = 5;

export type ServicePriceRowProps = {
  /** Anything with a name and a price: a stitching item or a design charge. */
  service: Pick<ServicePrice, 'name' | 'price'> & { enabled?: boolean };
  /** Small grey line under the name ("Piping, pleats, basic detailing"). */
  caption?: string;
  /** "+" before the price (design extras). */
  plus?: boolean;
  editing: boolean;
  draft: string;
  /** Leave out for rows that can't be switched off (design charges). */
  onToggle?: (enabled: boolean) => void;
  onStartEdit: () => void;
  onDraftChange: (digits: string) => void;
  onCommit: () => void;
};

/** (Switch) · name and caption · tappable price pill that turns into a numeric input. */
export function ServicePriceRow({ service, caption, plus, editing, draft, onToggle, onStartEdit, onDraftChange, onCommit }: ServicePriceRowProps) {
  const styles = useStyles();
  const enabled = service.enabled ?? true;
  return (
    <View style={styles.row}>
      {onToggle ? <ToggleSwitch value={enabled} onValueChange={onToggle} accessibilityLabel={`Toggle ${service.name}`} /> : null}
      <View style={styles.name}>
        <AppText size={15} weight="semibold" color={enabled ? 'text' : 'textDisabled'} numberOfLines={1}>
          {service.name}
        </AppText>
        {caption ? (
          <AppText size={12} color="textMuted" numberOfLines={2}>
            {caption}
          </AppText>
        ) : null}
      </View>
      {editing ? (
        <View style={[styles.pill, styles.pillEditing]}>
          <AppText size={15} weight="bold">
            {plus ? '+ ₹' : '₹'}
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
            {plus ? `+ ${formatINR(service.price)}` : formatINR(service.price)}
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
