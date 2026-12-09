import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { FadeInUp, Shine } from '../../../components/animations';
import { ResponsiveContainer } from '../../../components/layout';
import { formatINR, orderValue } from '../../../utils';
import type { VendorOrder } from '../../../types/models';
import { Shake } from './Shake';

type Props = { order: VendorOrder; onPress: () => void };

/** Yellow "New request · Priya Sharma" strip under the header (design: fu d1 shine). */
export function NewRequestBanner({ order, onPress }: Props) {
  const styles = useStyles();
  const left = order.respondMins !== undefined ? ` · ${order.respondMins} min left` : '';
  return (
    <FadeInUp index={1}>
      <PressableScale
        onPress={onPress}
        activeScale={0.99}
        accessibilityLabel={`New request from ${order.customer.name}, view`}
        style={styles.root}
      >
        <ResponsiveContainer style={styles.row}>
          <Shake>
            <Icon name="megaphone" size={24} color={colors.ordAlertInk} strokeWidth={2} />
          </Shake>
          <View style={styles.text}>
            <AppText size={14.5} weight="bold" color={colors.ordAlertInk} numberOfLines={1}>
              {`New request · ${order.customer.name}`}
            </AppText>
            <AppText size={12} color={colors.ordAlertInk} numberOfLines={1}>
              {`${order.title} · ${formatINR(orderValue(order))}${left}`}
            </AppText>
          </View>
          <View style={styles.pill}>
            <AppText size={12.5} weight="bold" color={colors.ordAlert}>
              View
            </AppText>
          </View>
        </ResponsiveContainer>
        <Shine />
      </PressableScale>
    </FadeInUp>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { backgroundColor: colors.ordAlert, paddingVertical: s(12), paddingHorizontal: s(16), overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  text: { flex: 1 },
  pill: { paddingVertical: s(6), paddingHorizontal: s(12), borderRadius: s(8), backgroundColor: colors.ordAlertInk },
}));
