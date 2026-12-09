import { View } from 'react-native';
import { AppText, Icon, type IconName } from '../../../components/common';
import { FadeInUp } from '../../../components/animations';
import { colors, createStyles } from '../../../theme';

type Props = { icon: IconName; title: string; message: string };

/** Empty state for an Orders tab. */
export function OrdersEmpty({ icon, title, message }: Props) {
  const styles = useStyles();
  return (
    <FadeInUp index={2} style={styles.root}>
      <View style={styles.tile}>
        <Icon name={icon} size={30} color="primary" strokeWidth={1.8} />
      </View>
      <AppText size={16} weight="bold" align="center" style={styles.title}>
        {title}
      </AppText>
      <AppText size={13} color="textMuted" align="center" style={styles.message}>
        {message}
      </AppText>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { marginTop: s(8), alignItems: 'center', paddingVertical: s(40), paddingHorizontal: s(32), backgroundColor: colors.surface },
  tile: { width: s(64), height: s(64), borderRadius: s(32), backgroundColor: colors.tintPink, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: s(14) },
  message: { marginTop: s(4) },
}));
