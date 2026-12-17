import { useState } from 'react';
import { LayoutAnimation, Linking, View } from 'react-native';
import { MenuRow } from '../../components/account';
import { AppText, Icon, PressableScale, Section } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, Screen } from '../../components/layout';
import { helpFaqs, support } from '../../data/account';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { colors, createStyles } from '../../theme';

/** Help & support: contact options + FAQs. Opened from Account, Home and Track order (with the order id). */
export default function HelpScreen({ navigation, route }: RootStackScreenProps<'Help'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const orderId = route.params?.orderId;
  const [open, setOpen] = useState<number | null>(0);

  const openUrl = (url: string, what: string) =>
    Linking.openURL(url).catch(() => showSnackbar({ message: `Could not open ${what}`, type: 'error' }));

  const toggle = (i: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen(prev => (prev === i ? null : i));
  };

  return (
    <Screen
      header={
        <GradientHeader
          title="Help & support"
          subtitle={orderId ? `About order #${orderId} · we reply in minutes` : '24×7 · we reply in minutes'}
        />
      }
    >
      <Section title="Contact us" padded={false} first>
        <FadeInUp>
          <MenuRow
            title="Chat on WhatsApp"
            subtitle="Fastest · replies in about 2 mins"
            icon="messageCircle"
            onPress={() => openUrl(support.whatsapp, 'WhatsApp')}
          />
          <MenuRow
            title="Call support"
            subtitle={support.phoneLabel}
            icon="phone"
            divider
            onPress={() => openUrl(`tel:${support.phone}`, 'the dialer')}
          />
          <MenuRow
            title="Email us"
            subtitle={support.email}
            icon="send"
            divider
            onPress={() => openUrl(`mailto:${support.email}${orderId ? `?subject=Order%20${orderId}` : ''}`, 'email')}
          />
          <MenuRow
            title="My orders"
            subtitle="Track, pay or cancel a booking"
            icon="clipboard"
            divider
            onPress={() => navigation.popTo(Routes.MainTabs, { screen: Routes.Orders })}
          />
        </FadeInUp>
      </Section>

      <Section title="Frequently asked" animateIndex={1}>
        {helpFaqs.map((faq, i) => {
          const expanded = open === i;
          return (
            <View key={faq.q} style={[styles.faq, i > 0 && styles.divider]}>
              <PressableScale
                onPress={() => toggle(i)}
                activeScale={0.99}
                accessibilityRole="button"
                accessibilityLabel={faq.q}
                accessibilityState={{ expanded }}
                style={styles.question}
              >
                <AppText size={14.5} weight="semibold" style={styles.questionText}>
                  {faq.q}
                </AppText>
                <Icon name={expanded ? 'minus' : 'plus'} size={18} color="primary" strokeWidth={2.2} />
              </PressableScale>
              {expanded ? (
                <AppText size={13.5} color="textBody" style={styles.answer}>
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
  faq: { paddingVertical: s(12) },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  question: { flexDirection: 'row', alignItems: 'center', gap: s(12) },
  questionText: { flex: 1 },
  answer: { marginTop: s(8), lineHeight: 20 },
}));
