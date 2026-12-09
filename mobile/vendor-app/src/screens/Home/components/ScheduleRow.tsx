import { View, type ImageSourcePropType } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Avatar, Icon, PressableScale } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';

type Props = {
  photo: ImageSourcePropType;
  title: string;
  subtitle: string;
  kind: 'visit' | 'delivery';
  onPress: () => void;
  divider?: boolean;
  index: number;
};

/** "4:00 PM · Home visit" / "6:30 PM · Delivery" row of Today’s schedule. */
export function ScheduleRow({ photo, title, subtitle, kind, onPress, divider, index }: Props) {
  const styles = useStyles();
  const visit = kind === 'visit';
  return (
    <FadeInUp index={index}>
      <PressableScale
        onPress={onPress}
        activeScale={0.99}
        accessibilityLabel={`${title}, ${subtitle}, ${visit ? 'Navigate' : 'Ready'}`}
        style={[styles.row, divider && styles.divider]}
      >
        <Avatar source={photo} size={46} radius={12} />
        <View style={styles.text}>
          <AppText size={15} weight="semibold" numberOfLines={1}>
            {title}
          </AppText>
          <AppText size={12.5} color="textMuted" numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </AppText>
        </View>
        <View style={[styles.chip, visit ? styles.navigate : styles.ready]}>
          {visit && <Icon name="navigation" size={14} color="white" strokeWidth={2.2} />}
          <AppText size={11} weight="bold" color={visit ? 'white' : 'success'}>
            {visit ? 'Navigate' : 'Ready'}
          </AppText>
        </View>
      </PressableScale>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: s(14), paddingVertical: s(12), paddingHorizontal: s(16), backgroundColor: colors.surface },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  text: { flex: 1, minWidth: 0 },
  subtitle: { marginTop: s(2) },
  chip: { flexDirection: 'row', alignItems: 'center', gap: s(4), paddingVertical: s(4), paddingHorizontal: s(9), borderRadius: s(20) },
  navigate: { backgroundColor: colors.accent },
  ready: { backgroundColor: colors.successTint },
}));
