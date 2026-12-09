import { View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Avatar, IconButton } from '../common';

/** Design: avatar ring rgba(255,255,255,0.8) and phone at opacity .85. */
const AVATAR_RING = colors.white80;
const WHITE_85 = colors.white85;

export type ProfileHeaderProps = {
  name: string;
  phone: string;
  avatar: ImageSourcePropType;
  onEdit?: () => void;
  style?: StyleProp<ViewStyle>;
};

/** Avatar · name / phone · edit button — pass as GradientHeader `titleRow`. */
export function ProfileHeader({ name, phone, avatar, onEdit, style }: ProfileHeaderProps) {
  const styles = useStyles();
  return (
    <View style={[styles.row, style]}>
      <Avatar source={avatar} size={62} borderColor={AVATAR_RING} borderWidth={3} />
      <View style={styles.text}>
        <AppText size={20} weight="bold" color="white" numberOfLines={1}>
          {name}
        </AppText>
        <AppText size={13} color={WHITE_85} numberOfLines={1}>
          {phone}
        </AppText>
      </View>
      {onEdit ? <IconButton icon="edit" variant="glass" onPress={onEdit} accessibilityLabel="Edit profile" /> : null}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(14),
    paddingTop: s(6),
    paddingHorizontal: s(16),
    paddingBottom: s(20),
  },
  text: { flex: 1, minWidth: 0 },
}));
