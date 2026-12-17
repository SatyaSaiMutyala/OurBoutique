import { View } from 'react-native';
import { Button, InfoBanner, Section } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { PaymentMethodOption } from '../../components/orders';
import { paymentMethods } from '../../data/payments';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAccount } from '../../store';

/** Account → Payment methods: pick the default used on "Pay for stitching" (paid only after measurements). */
export default function PaymentMethodsScreen(_props: RootStackScreenProps<'PaymentMethods'>) {
  const { showSnackbar } = useSnackbar();
  const { defaultPaymentMethodId, setDefaultPaymentMethod } = useAccount();

  const choose = (id: string) => {
    setDefaultPaymentMethod(id);
    const method = paymentMethods.find(m => m.id === id);
    showSnackbar({ message: `${method?.label ?? 'Method'} is now your default`, type: 'success' });
  };

  return (
    <Screen
      header={<GradientHeader title="Payment methods" subtitle="Default for paying after measurements" />}
      footer={
        <StickyFooter>
          <Button
            title="Add UPI ID or card"
            variant="outline"
            iconLeft="plus"
            shine={false}
            onPress={() => showSnackbar({ message: 'Adding a new UPI ID or card opens with live payments — use a saved method for now', type: 'info' })}
          />
        </StickyFooter>
      }
    >
      <FadeInUp>
        <InfoBanner tone="promo" icon="shieldCheck" message="Booking is always free. You pay once, after your tailor takes measurements." />
      </FadeInUp>
      <Section title="Saved methods" padded={false} animateIndex={1}>
        <View accessibilityRole="radiogroup">
          {paymentMethods.map(m => (
            <PaymentMethodOption
              key={m.id}
              label={m.label}
              subtitle={m.subtitle}
              glyph={m.glyph}
              tint={m.tint}
              glyphColor={m.glyphColor}
              selected={m.id === defaultPaymentMethodId}
              onPress={() => choose(m.id)}
            />
          ))}
        </View>
      </Section>
    </Screen>
  );
}
