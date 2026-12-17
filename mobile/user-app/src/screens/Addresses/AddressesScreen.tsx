import { View } from 'react-native';
import { MenuRow } from '../../components/account';
import { AppText, Button, InfoBanner, PressableScale, Radio, Section } from '../../components/common';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { visitAddressOf } from '../../data/user';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAccount } from '../../store';
import { createStyles } from '../../theme';
import type { Address } from '../../types/models';

const LABEL_ICON = { Home: 'home', Work: 'store', Other: 'mapPin' } as const;

/**
 * Account → Saved addresses, and the visit-address picker (`pick`) used by Home, Schedule visit and Review.
 * The selected address is where the tailor visits for new bookings.
 */
export default function AddressesScreen({ navigation, route }: RootStackScreenProps<'Addresses'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { addresses, selectedAddress, selectAddress } = useAccount();
  const pick = route.params?.pick ?? false;

  const choose = (address: Address) => {
    selectAddress(address.id);
    showSnackbar({ message: `Tailor visits ${address.label} · ${address.area}`, type: 'success' });
    if (pick && navigation.canGoBack()) navigation.goBack();
  };

  return (
    <Screen
      header={
        <GradientHeader
          title={pick ? 'Choose visit address' : 'Saved addresses'}
          subtitle={`${addresses.length} saved · tailor visits the selected one`}
        />
      }
      footer={
        <StickyFooter>
          <Button title="Add new address" iconLeft="plus" onPress={() => navigation.navigate(Routes.SetLocation, { mode: 'add' })} />
        </StickyFooter>
      }
    >
      <FadeInUp>
        <InfoBanner tone="tip" icon="home" message="Your tailor comes to this address to take measurements and collect fabric." />
      </FadeInUp>
      <Section padded={false} animateIndex={1}>
        {addresses.map((address, i) => {
          const selected = address.id === selectedAddress.id;
          return (
            <View key={address.id}>
              <MenuRow
                title={`${address.label}${selected ? ' · Selected' : ''}`}
                subtitle={`${visitAddressOf(address)}, ${address.city} ${address.pincode}`}
                icon={LABEL_ICON[address.label]}
                divider={i > 0}
                onPress={() => choose(address)}
                trailing={<Radio selected={selected} />}
              />
              <PressableScale
                onPress={() => navigation.navigate(Routes.SetLocation, { mode: 'edit', addressId: address.id })}
                accessibilityLabel={`Edit ${address.label} address`}
                hitSlop={8}
                style={styles.edit}
              >
                <AppText size={12.5} weight="bold" color="primary">
                  Edit
                </AppText>
              </PressableScale>
            </View>
          );
        })}
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  edit: { alignSelf: 'flex-start', marginLeft: s(74), marginTop: -s(6), paddingBottom: s(10) },
}));
