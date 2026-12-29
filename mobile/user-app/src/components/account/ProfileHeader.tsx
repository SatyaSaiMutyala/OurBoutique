import { View, type ImageSourcePropType } from 'react-native';
import { brand, brandGradients, colors, createStyles } from '../../theme';
import { AppText, Avatar, GradientView, Icon, PressableScale } from '../common';
import { Shimmer, ShimmerGroup } from '../feedback/Shimmer';

export type ProfileHeaderProps = {
  name: string;
  phone: string;
  avatar?: ImageSourcePropType;
  onEdit?: () => void;
  /** Shimmer in place of the name and phone while her profile loads. */
  loading?: boolean;
};

/** Profile card on the pink hero tint: photo · serif name / phone · round edit button. */
export function ProfileHeader({ name, phone, avatar, onEdit, loading }: ProfileHeaderProps) {
  const styles = useStyles();
  return (
    <View style={styles.shadow}>
      <GradientView gradient={brandGradients.heroPink} style={styles.card}>
        <Avatar source={avatar} size={66} borderColor={colors.white} borderWidth={3} />
        {loading ? (
          <ShimmerGroup label="Loading your profile" style={[styles.text, styles.loadingText]}>
            <Shimmer w="65%" h={20} r={7} style={styles.onPink} />
            <Shimmer w="45%" h={12} style={styles.onPink} />
          </ShimmerGroup>
        ) : (
          <View style={styles.text}>
            <AppText family="serif" size={21} weight="bold" letterSpacing={-0.2} color={brand.heading} numberOfLines={1} accessibilityRole="header">
              {name}
            </AppText>
            <AppText size={13.5} color={brand.textMuted} numberOfLines={1} style={styles.phone}>
              {phone}
            </AppText>
          </View>
        )}
        {onEdit ? (
          <PressableScale onPress={onEdit} accessibilityLabel="Edit profile" hitSlop={6} style={styles.edit}>
            <Icon name="edit" size={18} color={brand.plum} strokeWidth={2} />
          </PressableScale>
        ) : null}
      </GradientView>
    </View>
  );
}

const useStyles = createStyles(({ s, shadows }) => ({
  shadow: { borderRadius: s(18), backgroundColor: colors.surface, ...shadows.brandCard },
  loadingText: { gap: s(8) },
  onPink: { backgroundColor: 'rgba(255,255,255,0.65)' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(14),
    paddingVertical: s(16),
    paddingHorizontal: s(14),
    borderRadius: s(18),
    borderWidth: 1,
    borderColor: brand.cardBorder,
  },
  text: { flex: 1, minWidth: 0 },
  phone: { marginTop: s(3) },
  edit: {
    width: s(38),
    height: s(38),
    borderRadius: s(19),
    borderWidth: 1,
    borderColor: brand.cardBorder,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
