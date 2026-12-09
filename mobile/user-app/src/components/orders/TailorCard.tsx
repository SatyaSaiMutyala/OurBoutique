import { View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Avatar, IconButton } from '../common';

export type TailorCardProps = {
  name: string;
  subtitle: string;
  avatar: ImageSourcePropType;
  onChat?: () => void;
  style?: StyleProp<ViewStyle>;
};

/** White band: tailor photo · name / role · round chat button. */
export function TailorCard({ name, subtitle, avatar, onChat, style }: TailorCardProps) {
  const styles = useStyles();
  return (
    <View style={[styles.root, style]}>
      <Avatar source={avatar} size={44} />
      <View style={styles.text}>
        <AppText size={15} weight="bold" numberOfLines={1}>
          {name}
        </AppText>
        <AppText size={12} color="textMuted" numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
      {onChat ? (
        <IconButton icon="messageCircle" variant="tint" size={40} iconSize={18} onPress={onChat} accessibilityLabel={`Chat with ${name}`} />
      ) : null}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flexDirection: 'row', alignItems: 'center', gap: s(12), paddingVertical: s(12), paddingHorizontal: s(16), backgroundColor: colors.surface },
  text: { flex: 1 },
}));
