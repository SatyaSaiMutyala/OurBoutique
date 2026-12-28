import { Linking, Platform, View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Avatar, Icon, PressableScale, Section, type IconName } from '../../../components/common';
import { useSnackbar } from '../../../components/feedback';
import { formatPhone } from '../../../utils';
import type { VendorOrder } from '../../../types/models';
import { directionsUrl } from '../../../services/trip/useTripActions';

type Action = { label: string; icon: IconName; bg: string; fg: string; url: string; error: string };

/** Customer name/phone with Call · WhatsApp · Navigate shortcuts (iOS & Android URL schemes). */
export function CustomerCard({ order }: { order: VendorOrder }) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { customer } = order;
  const query = encodeURIComponent(order.address);

  // The API keeps the customer's number private: without it there is no Call / WhatsApp.
  const reachable = !!customer.phone;
  const all: Action[] = [
    { label: 'Call', icon: 'phone', bg: colors.tintPink, fg: colors.primary, url: `tel:+91${customer.phone}`, error: 'Calling isn’t available on this device' },
    {
      label: 'WhatsApp',
      icon: 'messageCircle',
      bg: colors.successTint,
      fg: colors.success,
      url: `whatsapp://send?phone=91${customer.phone}`,
      error: 'WhatsApp isn’t installed on this device',
    },
    {
      label: 'Navigate',
      icon: 'navigation',
      bg: colors.blueTint,
      fg: colors.blueText,
      // Her map pin when the address has one (exact door), else the typed address.
      url: order.pin ? directionsUrl(order) : Platform.select({ ios: `maps:0,0?q=${query}`, default: `geo:0,0?q=${query}` }),
      error: 'Couldn’t open maps on this device',
    },
  ];
  const actions = reachable ? all : all.filter(a => a.label === 'Navigate');

  const open = (a: Action) => Linking.openURL(a.url).catch(() => showSnackbar({ message: a.error, type: 'error' }));

  return (
    <Section first animateIndex={0} padded={false} style={styles.root}>
      <View style={styles.row}>
        <Avatar source={customer.avatar} size={46} />
        <View style={styles.grow}>
          <AppText size={16} weight="bold">
            {customer.name}
          </AppText>
          <AppText size={12.5} color="textMuted">
            {reachable ? `+91 ${formatPhone(customer.phone)}` : order.area}
          </AppText>
        </View>
      </View>
      <View style={styles.actions}>
        {actions.map(a => (
          <PressableScale
            key={a.label}
            onPress={() => open(a)}
            accessibilityLabel={`${a.label} ${customer.firstName}`}
            style={[styles.action, { backgroundColor: a.bg }]}
          >
            <Icon name={a.icon} size={20} color={a.fg} strokeWidth={2} />
            <AppText size={12.5} weight="bold" color={a.fg}>
              {a.label}
            </AppText>
          </PressableScale>
        ))}
      </View>
    </Section>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { paddingVertical: s(14), paddingHorizontal: s(16) },
  row: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  grow: { flex: 1 },
  actions: { flexDirection: 'row', gap: s(8), marginTop: s(12) },
  action: { flex: 1, alignItems: 'center', gap: s(4), paddingVertical: s(10), borderRadius: s(12) },
}));
