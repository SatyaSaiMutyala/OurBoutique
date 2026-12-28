import { useRef, useState } from 'react';
import { View, type TextInputInstance } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { OptionPill } from '../../components/boutiques';
import { PillButton } from '../../components/brand';
import { AppText, TextField } from '../../components/common';
import { ResponsiveContainer, Screen, StickyFooter } from '../../components/layout';
import { FadeInUp } from '../../components/animations';
import { useSnackbar } from '../../components/feedback';
import { addressLabelOptions } from '../../data/auth';
import { homeAddress } from '../../data/user';
import { useAccount } from '../../store';
import type { Address } from '../../types/models';
import { Routes } from '../../navigation/routes';
import type { RootStackScreenProps } from '../../navigation/types';
import { AddressSummary, LocationMap } from './components';
import { useAddressPin } from './useAddressPin';

/** Readable form width on tablets (unscaled px). */
const FORM_MAX_WIDTH = 600;

/**
 * Onboarding (after OTP): confirm → Home. From Saved addresses / booking (`add` / `edit`):
 * saves the address, makes it the visit address and goes back to where the customer was.
 */
export default function SetLocationScreen({ navigation, route }: RootStackScreenProps<'SetLocation'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { profile, updateProfile, addresses, selectedAddress, saveAddress } = useAccount();
  const mode = route.params?.mode ?? 'onboarding';
  const keepDefault = route.params?.keepDefault ?? false;
  const editing = mode === 'edit' ? addresses.find(a => a.id === route.params?.addressId) : undefined;
  // A new address starts at the pinned map location with an empty flat.
  const base: Address = editing ?? (mode === 'add' ? { ...homeAddress, id: '', flat: '', label: 'Other' } : selectedAddress);
  const searchRef = useRef<TextInputInstance>(null);
  const flatRef = useRef<TextInputInstance>(null);
  const [name, setName] = useState(profile.name);
  const [flat, setFlat] = useState(base.flat);
  const [label, setLabel] = useState<Address['label']>(base.label);

  const [saving, setSaving] = useState(false);

  // The map pin: her saved one when editing; a new address starts where the phone is.
  const startPin = typeof base.latitude === 'number' && typeof base.longitude === 'number' ? { lat: base.latitude, lng: base.longitude } : null;
  const pin = useAddressPin(startPin, { locateOnOpen: !startPin && mode !== 'edit' });
  // What the pin says the address is (the area, street, city and pincode under it), else what she has.
  const shown: Address = pin.pick ? { ...base, area: pin.pick.area || base.area, line1: pin.pick.line1 || base.line1, city: pin.pick.city || base.city, pincode: pin.pick.pincode || base.pincode } : base;
  const placed = pin.moved ? { latitude: pin.center.lat, longitude: pin.center.lng } : startPin ? { latitude: startPin.lat, longitude: startPin.lng } : {};

  const useCurrent = async () => {
    const result = await pin.locateMe();
    if (result === 'denied') showSnackbar({ message: 'Allow location for OurBoutique in Settings, or move the map to your door', type: 'error' });
    else if (result === 'failed') showSnackbar({ message: 'We couldn’t find you right now · move the map to your door', type: 'error' });
  };

  const handleConfirm = async () => {
    if (saving) return;
    if (!name.trim() || !flat.trim()) {
      showSnackbar({ message: 'Please add your name and flat / floor', type: 'error' });
      return;
    }
    // Saved to her account first; on a failure the snackbar says why and she stays here.
    setSaving(true);
    const nameSaved = name.trim() === profile.name || (await updateProfile({ name: name.trim() }));
    const addressId = nameSaved ? await saveAddress({ ...shown, ...placed, id: base.id || undefined, flat: flat.trim(), label }, !keepDefault) : null;
    setSaving(false);
    if (!addressId) return;
    if (mode === 'onboarding' || !navigation.canGoBack()) {
      navigation.reset({ index: 0, routes: [{ name: Routes.MainTabs }] });
      return;
    }
    showSnackbar({ message: !keepDefault ? `${label} address saved · tailor visits here` : editing ? 'Address updated' : 'Address added', type: 'success' });
    navigation.goBack();
  };

  return (
    <Screen
      constrain={false}
      statusBar="dark-content"
      backgroundColor={colors.surface}
      contentStyle={styles.scrollContent}
      footer={
        <StickyFooter>
          <PillButton title={mode === 'onboarding' ? 'Confirm Location & Continue' : 'Save Address'} size="lg" icon={mode === 'onboarding' ? 'arrowRight' : 'check'} fullWidth disabled={pin.resolving} onPress={handleConfirm} />
        </StickyFooter>
      }
    >
      <LocationMap
        searchRef={searchRef}
        onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        onUseCurrentLocation={useCurrent}
        center={pin.center}
        target={pin.target}
        onIdle={pin.onMapIdle}
        query={pin.query}
        onChangeQuery={pin.setQuery}
        suggestions={pin.suggestions}
        onPick={pin.choose}
        locating={pin.locating}
      />

      <View style={styles.sheet}>
        <ResponsiveContainer maxWidth={FORM_MAX_WIDTH} style={styles.sheetInner}>
          <FadeInUp>
            <AddressSummary address={shown} resolving={pin.resolving} onChange={() => searchRef.current?.focus()} />
          </FadeInUp>

          <FadeInUp index={1} style={styles.fields}>
            <TextField
              label="Your name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              textContentType="name"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => flatRef.current?.focus()}
              containerStyle={styles.field}
              style={styles.input}
            />
            <TextField
              label="Flat / Floor"
              ref={flatRef}
              value={flat}
              onChangeText={setFlat}
              returnKeyType="done"
              onSubmitEditing={handleConfirm}
              containerStyle={styles.field}
              style={styles.input}
            />
          </FadeInUp>

          <FadeInUp index={2}>
            <AppText size={13.5} weight="semibold" color={brand.textMuted} style={styles.saveAsLabel}>
              Save as
            </AppText>
            <View style={styles.chips}>
              {addressLabelOptions.map(option => (
                <OptionPill
                  key={option.id}
                  label={option.label}
                  icon={option.icon}
                  selected={label === option.id}
                  onPress={() => setLabel(option.id)}
                />
              ))}
            </View>
          </FadeInUp>
        </ResponsiveContainer>
      </View>
    </Screen>
  );
}

const useStyles = createStyles(({ s, fonts }) => ({
  scrollContent: { paddingBottom: 0 },
  sheet: {
    flex: 1,
    marginTop: -s(22),
    paddingTop: s(20),
    paddingHorizontal: s(18),
    paddingBottom: s(20),
    backgroundColor: colors.surface,
    borderTopLeftRadius: s(22),
    borderTopRightRadius: s(22),
  },
  sheetInner: { gap: s(14) },
  fields: { flexDirection: 'row', gap: s(10) },
  field: { flex: 1, gap: s(4) },
  input: { fontFamily: fonts.regular },
  saveAsLabel: { marginBottom: s(6) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: s(8) },
}));
