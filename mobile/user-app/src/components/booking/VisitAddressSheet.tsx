import { View } from 'react-native';
import { addressLine } from '../../data/user';
import { brand, colors, createStyles } from '../../theme';
import type { Address } from '../../types/models';
import { BottomSheet } from '../brand';
import { AppText, Icon, PressableScale } from '../common';

type Props = {
  open: boolean;
  addresses: Address[];
  selectedId: string;
  onClose: () => void;
  onSelect: (address: Address) => void;
  onAdd: () => void;
};

/** "Visit address" — pick one of the saved addresses for the home visit, or add a new one. */
export function VisitAddressSheet({ open, addresses, selectedId, onClose, onSelect, onAdd }: Props) {
  const styles = useStyles();
  return (
    <BottomSheet open={open} title="Visit address" onClose={onClose}>
      <View style={styles.list} accessibilityRole="radiogroup">
        {addresses.map((a, i) => {
          const on = a.id === selectedId;
          return (
            <PressableScale
              key={a.id}
              onPress={() => onSelect(a)}
              activeScale={0.99}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${a.label}: ${addressLine(a)}`}
              style={[styles.row, on && styles.rowOn]}
            >
              <Icon name={a.label === 'Work' ? 'store' : 'home'} size={22} color={brand.plum} strokeWidth={1.9} />
              <View style={styles.text}>
                <View style={styles.label}>
                  <AppText size={15.5} weight="bold">
                    {a.label}
                  </AppText>
                  {i === 0 ? (
                    <View style={styles.default}>
                      <AppText size={11.5} weight="semibold" color={brand.tagText}>
                        Default
                      </AppText>
                    </View>
                  ) : null}
                </View>
                <AppText size={13.5} lineHeight={19} color="textMuted">
                  {addressLine(a)}
                </AppText>
              </View>
              {on ? <Icon name="check" size={20} color={brand.magenta} strokeWidth={2.4} /> : null}
            </PressableScale>
          );
        })}
        <PressableScale onPress={onAdd} accessibilityLabel="Add new address" style={styles.add}>
          <Icon name="plus" size={18} color={brand.magenta} strokeWidth={2.2} />
          <AppText size={15} weight="semibold" color={brand.magenta}>
            Add new address
          </AppText>
        </PressableScale>
      </View>
    </BottomSheet>
  );
}

const useStyles = createStyles(({ s }) => ({
  list: { gap: s(10), paddingVertical: s(6) },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(14),
    paddingHorizontal: s(16),
    borderRadius: s(16),
    borderWidth: 1.5,
    borderColor: brand.cardBorder,
    backgroundColor: colors.white,
  },
  rowOn: { borderColor: brand.magenta, backgroundColor: brand.lavenderCard },
  text: { flex: 1, minWidth: 0, gap: s(2) },
  label: { flexDirection: 'row', alignItems: 'center', gap: s(8) },
  default: { paddingVertical: s(2), paddingHorizontal: s(8), borderRadius: 999, backgroundColor: brand.tagBg },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: s(8),
    minHeight: s(56),
    borderRadius: s(16),
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderAccent,
    backgroundColor: brand.lavenderCard,
  },
}));
