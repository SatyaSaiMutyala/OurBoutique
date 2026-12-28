import { useState } from 'react';
import { LayoutAnimation, View } from 'react-native';
import { MenuRow, type MenuRowProps } from '../../components/account';
import { AppText, Icon, PressableScale, Section } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { AppHeader, Screen } from '../../components/layout';
import { helpFaqs, support } from '../../data/account';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { brand, colors, createStyles } from '../../theme';
import { openLink } from '../../utils/contact';

/** Help & support: WhatsApp / Call / Email rows + FAQ accordion. `orderId` is added to the email subject. */
export default function HelpScreen({ route }: RootStackScreenProps<'Help'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const orderId = route.params?.orderId;
  const [open, setOpen] = useState<number | null>(0);
  const go = (url: string, app: string) => () => openLink(url, () => showSnackbar({ message: `Could not open ${app}`, type: 'error' }));

  const contact = support();
  const contacts: MenuRowProps[] = [
    { icon: 'messageCircle', title: 'Chat on WhatsApp', subtitle: 'Replies in about 2 mins', onPress: go(contact.whatsapp, 'WhatsApp'), tint: colors.successTint, iconColor: colors.success },
    { icon: 'phone', title: 'Call us', subtitle: contact.phoneLabel, onPress: go(`tel:${contact.phone}`, 'the dialer') },
    {
      icon: 'send',
      title: 'Email',
      subtitle: contact.email,
      onPress: go(`mailto:${contact.email}${orderId ? `?subject=Order%20${orderId}` : ''}`, 'your email app'),
      tint: colors.tintLavender,
      iconColor: colors.violet,
    },
  ];

  const toggle = (i: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen(prev => (prev === i ? null : i));
  };

  return (
    <Screen header={<AppHeader title="Help & support" subtitle="24×7 chat · 8 AM – 10 PM calls" />} tabBar={Routes.Account} gutter>
      <Section title="Contact us" variant="page" first padded={false} animateIndex={1}>
        {contacts.map((c, i) => (
          <MenuRow key={c.title} divider={i > 0} {...c} />
        ))}
      </Section>
      <Section title="Frequently asked questions" variant="page" padded={false} animateIndex={2}>
        {helpFaqs().map((faq, i) => {
          const expanded = open === i;
          return (
            <View key={faq.q} style={[i > 0 && styles.divider, expanded && styles.open]}>
              <PressableScale onPress={() => toggle(i)} activeScale={0.99} accessibilityLabel={faq.q} accessibilityState={{ expanded }} style={styles.question}>
                <AppText size={14.5} weight="bold" color={brand.text} style={styles.flex}>
                  {faq.q}
                </AppText>
                <View style={expanded && styles.flipped}>
                  <Icon name="chevronDown" size={18} color={brand.magenta} />
                </View>
              </PressableScale>
              {expanded ? (
                <AppText size={13.5} lineHeight={20} color="textBody" style={styles.answer}>
                  {faq.a}
                </AppText>
              ) : null}
            </View>
          );
        })}
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  flex: { flex: 1 },
  divider: { borderTopWidth: 1, borderTopColor: brand.divider },
  open: { backgroundColor: brand.lavenderCard },
  question: { flexDirection: 'row', alignItems: 'center', gap: s(12), padding: s(14) },
  flipped: { transform: [{ rotate: '180deg' }] },
  answer: { paddingHorizontal: s(14), paddingBottom: s(14) },
}));
