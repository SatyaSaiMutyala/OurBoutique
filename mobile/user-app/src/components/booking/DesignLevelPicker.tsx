import { View } from 'react-native';
import { AppText, PressableScale, Radio } from '../common';
import { brand, createStyles } from '../../theme';
import { designChargeLabel, designLevelsOfItem, type RateCard } from '../../contract';

export type DesignLevelPickerProps = {
  /** "Blouse" — used in the accessibility label. */
  itemName: string;
  itemId: string;
  serviceId: string;
  card: RateCard;
  value: string | undefined;
  onChange: (levelId: string) => void;
};

/** Design levels the admin set for a service (Basic / Medium / Heavy / Custom) with this boutique's charge. */
export function DesignLevelPicker({ itemName, itemId, serviceId, card, value, onChange }: DesignLevelPickerProps) {
  const styles = useStyles();
  const levels = designLevelsOfItem(itemId);
  if (levels.length === 0) return null;
  return (
    <View accessibilityRole="radiogroup" style={styles.list}>
      {levels.map((level, i) => {
        const selected = level.id === value;
        const charge = designChargeLabel(card, serviceId, level);
        return (
          <PressableScale
            key={level.id}
            onPress={() => onChange(level.id)}
            activeScale={0.99}
            accessibilityRole="radio"
            accessibilityLabel={`${itemName}: ${level.name}, ${charge}`}
            accessibilityState={{ selected }}
            style={[styles.row, i > 0 && styles.divider, selected && styles.selected]}
          >
            <View style={styles.text}>
              <AppText size={14} weight="bold" color={brand.heading}>
                {level.name}
              </AppText>
              <AppText size={12} color="textMuted">
                {level.description}
              </AppText>
            </View>
            <AppText size={13} weight="bold" color={level.kind === 'extra' ? brand.plum : 'textMuted'}>
              {charge}
            </AppText>
            <Radio selected={selected} color={brand.plum} />
          </PressableScale>
        );
      })}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  list: { borderWidth: 1, borderColor: brand.cardBorder, borderRadius: s(14), overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingVertical: s(11), paddingHorizontal: s(14) },
  divider: { borderTopWidth: 1, borderTopColor: brand.cardBorder },
  selected: { backgroundColor: brand.pinkCard },
  text: { flex: 1 },
}));
