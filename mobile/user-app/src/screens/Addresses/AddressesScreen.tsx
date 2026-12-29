import { View } from 'react-native';
import { DashedAddButton, TextAction } from '../../components/account';
import { AppText, Icon, IconTile, Section, type IconName } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { Shimmer, ShimmerGroup, ShimmerLines } from '../../components/feedback/Shimmer';
import { AppHeader, Screen } from '../../components/layout';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAccount } from '../../store';
import { brand, colors, createStyles } from '../../theme';
import type { Address } from '../../types/models';

const LABEL_ICON: Record<Address['label'], IconName> = { Home: 'home', Work: 'store', Other: 'mapPin' };

/** Saved addresses with Add / Edit / Set default / Delete. The default one is where the tailor visits. */
export default function AddressesScreen({ navigation }: RootStackScreenProps<'Addresses'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { addresses, accountLoading, selectedAddress, selectAddress, deleteAddress } = useAccount();
  const done = (message: string) => showSnackbar({ message, type: 'success' });

  return (
    <Screen header={<AppHeader title="Saved addresses" subtitle="Where the tailor visits & delivers" />} tabBar={Routes.Account} gutter>
      <Section variant="page" first padded={false} animateIndex={1}>
        {accountLoading ? (
          <ShimmerGroup label="Loading your addresses">
            {[0, 1].map(i => (
              <View key={i} style={[styles.row, i > 0 && styles.divider]}>
                <Shimmer w={42} h={42} r={12} />
                <View style={styles.text}>
                  <Shimmer w="30%" h={14} />
                  <ShimmerLines lines={2} widths={['85%', '50%']} style={styles.loadingLines} />
                </View>
              </View>
            ))}
          </ShimmerGroup>
        ) : null}
        {addresses.map((a, i) => {
          const isDefault = a.id === selectedAddress.id;
          return (
            <View key={a.id} style={[styles.row, i > 0 && styles.divider, isDefault && styles.default]}>
              <IconTile icon={LABEL_ICON[a.label]} size={42} radius={12} iconSize={21} tint={isDefault ? colors.white : brand.chipTile} iconColor={brand.plum} />
              <View style={styles.text}>
                <View style={styles.titleRow}>
                  <AppText size={15} weight="bold" color={brand.text}>
                    {a.label}
                  </AppText>
                  {isDefault ? (
                    <View style={styles.pill}>
                      <Icon name="check" size={11} color="success" strokeWidth={3} />
                      <AppText size={11} weight="bold" color="success">
                        Default
                      </AppText>
                    </View>
                  ) : null}
                </View>
                <AppText size={13} lineHeight={19} color="textBody" style={styles.address}>
                  {`${[a.flat, a.line1, a.area].filter(Boolean).join(', ')}\n${a.city} – ${a.pincode}`}
                </AppText>
                <View style={styles.actions}>
                  <TextAction
                    label="Edit"
                    accessibilityLabel={`Edit ${a.label} address`}
                    onPress={() => navigation.navigate(Routes.SetLocation, { mode: 'edit', addressId: a.id, keepDefault: true })}
                  />
                  {!isDefault ? (
                    <>
                      <TextAction
                        label="Set default"
                        accessibilityLabel={`Set ${a.label} address as default`}
                        onPress={() => {
                          selectAddress(a.id);
                          done('Default address updated');
                        }}
                      />
                      <TextAction
                        label="Delete"
                        muted
                        accessibilityLabel={`Delete ${a.label} address`}
                        onPress={async () => {
                          if (await deleteAddress(a.id)) done('Address deleted');
                        }}
                      />
                    </>
                  ) : null}
                </View>
              </View>
            </View>
          );
        })}
      </Section>
      <Section variant="plain" animateIndex={2}>
        <DashedAddButton label="Add address" onPress={() => navigation.navigate(Routes.SetLocation, { mode: 'add', keepDefault: true })} />
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: { flexDirection: 'row', gap: s(14), padding: s(14) },
  divider: { borderTopWidth: 1, borderTopColor: brand.divider },
  default: { backgroundColor: brand.lavenderCard },
  text: { flex: 1, minWidth: 0 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: s(8) },
  pill: { flexDirection: 'row', alignItems: 'center', gap: s(3), paddingVertical: s(3), paddingHorizontal: s(8), borderRadius: s(20), backgroundColor: colors.successTint },
  address: { marginTop: s(2) },
  loadingLines: { marginTop: s(10) },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: s(18), marginTop: s(10) },
}));
