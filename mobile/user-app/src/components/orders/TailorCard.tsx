import { View, type ImageSourcePropType } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { BrandCard } from '../brand';
import { AppText, Avatar, Icon, IconButton } from '../common';

export type TailorCardProps = {
  name: string;
  role: string;
  rating?: number;
  avatar: ImageSourcePropType;
  onChat?: () => void;
  onCall?: () => void;
};

/** Tailor card: photo · name / role · chat and call buttons. */
export function TailorCard({ name, role, rating, avatar, onChat, onCall }: TailorCardProps) {
  const styles = useStyles();
  return (
    <BrandCard style={styles.root}>
      <Avatar source={avatar} size={52} borderColor={colors.white} borderWidth={2} />
      <View style={styles.text}>
        <AppText size={16} weight="bold" color={brand.text} numberOfLines={1}>
          {name}
        </AppText>
        <View style={styles.role}>
          <AppText size={12.5} color={brand.textMuted}>
            {rating ? `${role} ·` : role}
          </AppText>
          {rating ? (
            <>
              <Icon name="star" size={13} color={brand.star} fill={brand.star} strokeWidth={1.4} />
              <AppText size={12.5} color={brand.textMuted}>
                {rating}
              </AppText>
            </>
          ) : null}
        </View>
      </View>
      {onChat ? <IconButton icon="messageCircle" variant="white" color={brand.plum} size={40} iconSize={18} onPress={onChat} accessibilityLabel={`Chat with ${name}`} /> : null}
      {onCall ? <IconButton icon="phone" variant="white" color={brand.plum} size={40} iconSize={18} onPress={onCall} accessibilityLabel={`Call ${name}`} /> : null}
    </BrandCard>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { flexDirection: 'row', alignItems: 'center', gap: s(12), padding: s(12) },
  text: { flex: 1, minWidth: 0 },
  role: { flexDirection: 'row', alignItems: 'center', gap: s(4) },
}));
