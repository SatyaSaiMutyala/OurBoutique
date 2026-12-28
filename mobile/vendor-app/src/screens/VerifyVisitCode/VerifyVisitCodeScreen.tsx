import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { colors, createStyles } from '../../theme';
import { AppText, Button, Icon, Tag } from '../../components/common';
import { FadeInUp, PopIn } from '../../components/animations';
import { GradientHeader, Screen } from '../../components/layout';
import { NumericKeypad, useKeypadInput } from '../../components/auth';
import { useSnackbar } from '../../components/feedback';
import { useOrders } from '../../store';
import { Routes } from '../../navigation/routes';
import { withOrder } from '../../components/orders';
import type { RootStackScreenProps } from '../../navigation/types';
import type { VendorOrder } from '../../types/models';
import { VisitCodeBoxes } from './components';

const CODE_DIGITS = 4;

/** Doorstep check (design 11): the tailor types the customer's visit code on the in-app keypad. */
function VerifyVisitCodeContent({ navigation, order }: RootStackScreenProps<'VerifyVisitCode'> & { order: VendorOrder }) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { verifyVisitCode } = useOrders();
  const { customer } = order;
  const { value, onDigit, onDelete } = useKeypadInput('', CODE_DIGITS);

  const complete = value.length === CODE_DIGITS;
  // The server checks the code once all digits are in; a new digit clears the answer.
  const [checked, setChecked] = useState<{ code: string; matched: boolean } | null>(null);
  const matched = complete && checked?.code === value && checked.matched;
  const prefix = 'TV';

  useEffect(() => {
    if (!complete) return;
    let current = true;
    // A wrong code shows the server's message ("Code doesn’t match · ask the customer…").
    verifyVisitCode(order.id, `${prefix}${value}`).then(ok => current && setChecked({ code: value, matched: ok }));
    return () => {
      current = false;
    };
  }, [complete, value, order.id, verifyVisitCode]);

  const submit = () => {
    if (!matched) {
      showSnackbar({ message: `Code doesn’t match. Ask ${customer.firstName} to check her app`, type: 'error' });
      return;
    }
    navigation.replace(Routes.CollectFabric, { orderId: order.id, code: `${prefix}${value}` });
  };

  return (
    <Screen
      scroll={false}
      header={<GradientHeader title="Verify at doorstep" subtitle={`Ask ${customer.firstName} for her visit code`} />}
      footer={<NumericKeypad onDigit={onDigit} onDelete={onDelete} />}
    >
      <View style={styles.card}>
        <PopIn style={styles.tile}>
          <Icon name="shieldCheck" size={36} color="primary" strokeWidth={1.8} />
        </PopIn>
        <FadeInUp index={1}>
          <AppText size={18} weight="bold" align="center" style={styles.title}>
            Enter customer’s visit code
          </AppText>
        </FadeInUp>
        <FadeInUp index={2}>
          <VisitCodeBoxes prefix={prefix} value={value} length={CODE_DIGITS} matched={matched} />
        </FadeInUp>
        {matched ? (
          <PopIn style={styles.matched}>
            <Tag label={`Code matched · ${customer.name}`} tone="success" icon="check" size="md" style={styles.tag} />
          </PopIn>
        ) : null}
      </View>
      <View style={styles.ctaBand}>
        <Button
          title="Verify & Collect Fabric"
          onPress={submit}
          shine={matched}
          accessibilityLabel="Verify & Collect Fabric"
          style={!matched && styles.dimmed}
        />
      </View>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { backgroundColor: colors.surface, paddingTop: s(26), paddingHorizontal: s(20), paddingBottom: s(20), alignItems: 'center' },
  tile: {
    width: s(72),
    height: s(72),
    borderRadius: s(22),
    backgroundColor: colors.tintPink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { marginTop: s(14) },
  matched: { marginTop: s(14) },
  tag: { borderRadius: s(20), paddingVertical: s(4), paddingHorizontal: s(9) },
  ctaBand: { backgroundColor: colors.surface, marginTop: s(8), paddingVertical: s(14), paddingHorizontal: s(20) },
  dimmed: { opacity: 0.5 },
}));

/** Waits for the order (the boutique's list loads after login) before showing it. */
export default withOrder(VerifyVisitCodeContent);
