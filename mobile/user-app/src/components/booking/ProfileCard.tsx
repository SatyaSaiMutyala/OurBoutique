import { View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { AppText, Avatar, PressableScale } from '../common';
import { colors, createStyles } from '../../theme';

export type ProfileCardProps = {
  name: string;
  subtitle?: string;
  image: ImageSourcePropType;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/** Selectable person card (avatar · name · subtitle) — "Priya (Me) / Blouse · Main". */
export function ProfileCard({ name, subtitle, image, selected, onPress, style }: ProfileCardProps) {
  const styles = useStyles();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={name}
      accessibilityState={{ selected: !!selected }}
      style={[styles.card, selected && styles.selected, style]}
    >
      <Avatar source={image} size={38} />
      <View style={styles.text}>
        <AppText size={14} weight="bold" numberOfLines={1}>
          {name}
        </AppText>
        {subtitle ? (
          <AppText size={11.5} color="textMuted" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
    </PressableScale>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    paddingVertical: s(8),
    paddingHorizontal: s(10),
    borderRadius: s(14),
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.surfaceSelected },
  text: { flex: 1 },
}));
