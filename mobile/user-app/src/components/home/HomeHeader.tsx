import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Avatar, Icon, IconButton, PressableScale } from '../common';
import { GradientHeader } from '../layout';
import type { Address, User } from '../../types/models';

export type HomeHeaderProps = {
  user: User;
  address: Address;
  hasNotifications?: boolean;
  onAvatarPress?: () => void;
  onLocationPress?: () => void;
  onNotificationsPress?: () => void;
  onHelpPress?: () => void;
  onSearchPress?: () => void;
  onVoicePress?: () => void;
};

/** Home gradient header: avatar · location picker · bell/help, then the search bar. */
export function HomeHeader({
  user,
  address,
  hasNotifications,
  onAvatarPress,
  onLocationPress,
  onNotificationsPress,
  onHelpPress,
  onSearchPress,
  onVoicePress,
}: HomeHeaderProps) {
  const styles = useStyles();
  return (
    <GradientHeader
      titleRow={
        <View style={styles.row}>
          <PressableScale onPress={onAvatarPress} accessibilityLabel="Account">
            <Avatar source={user.avatar} size={40} borderColor="rgba(255,255,255,0.7)" />
          </PressableScale>
          <PressableScale onPress={onLocationPress} accessibilityLabel={`Location ${address.area}`} style={styles.location} activeScale={0.99}>
            <View style={styles.areaRow}>
              <AppText size={16} weight="bold" color="white" numberOfLines={1}>
                {address.area}
              </AppText>
              <Icon name="chevronDown" size={16} color="white" strokeWidth={2.4} />
            </View>
            <AppText size={12} color="rgba(255,255,255,0.8)">
              {address.city} {address.pincode}
            </AppText>
          </PressableScale>
          <IconButton icon="bell" accessibilityLabel="Notifications" dot={hasNotifications} onPress={onNotificationsPress} />
          <IconButton icon="helpCircle" accessibilityLabel="Help" onPress={onHelpPress} />
        </View>
      }
    >
      <View style={styles.searchWrap}>
        <PressableScale onPress={onSearchPress} accessibilityLabel="Search" activeScale={0.99} style={styles.search}>
          <Icon name="search" size={18} color="primary" strokeWidth={2} />
          <AppText size={14} color="textMuted" style={styles.searchText} numberOfLines={1}>
            Search “maggam blouse” or boutiques
          </AppText>
          <PressableScale onPress={onVoicePress} accessibilityLabel="Voice search" hitSlop={8}>
            <Icon name="mic" size={18} color="primary" strokeWidth={2} />
          </PressableScale>
        </PressableScale>
      </View>
    </GradientHeader>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(10), paddingHorizontal: s(16), paddingBottom: s(12) },
  location: { flex: 1 },
  areaRow: { flexDirection: 'row', alignItems: 'center', gap: s(4) },
  searchWrap: { paddingHorizontal: s(16), paddingBottom: s(14) },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(10),
    height: s(44),
    paddingHorizontal: s(14),
    borderRadius: s(12),
    backgroundColor: colors.white,
  },
  searchText: { flex: 1 },
}));
