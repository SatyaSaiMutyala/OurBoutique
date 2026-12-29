import { useRef, useState } from 'react';
import { View, type TextInputInstance } from 'react-native';
import { PillButton } from '../../components/brand';
import { AppText, Avatar, Icon, Section, TextField } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { Shimmer, ShimmerGroup } from '../../components/feedback/Shimmer';
import { AppHeader, Screen, StickyFooter } from '../../components/layout';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAccount } from '../../store';
import { brand, createStyles } from '../../theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const HEADER = <AppHeader title="Edit profile" subtitle="Used on your bookings and invoices" />;

/**
 * Account → edit (pencil): name and email. The phone number is the verified login and can't be changed here.
 * Opened while her profile is still loading, the form's shape shimmers first, so it never starts empty.
 */
export default function EditProfileScreen(props: RootStackScreenProps<'EditProfile'>) {
  const { accountLoading } = useAccount();
  return accountLoading ? <EditProfileLoading /> : <EditProfileForm {...props} />;
}

function EditProfileLoading() {
  const styles = useStyles();
  return (
    <Screen gutter header={HEADER}>
      <Section variant="page" first>
        <ShimmerGroup label="Loading your profile" style={styles.form}>
          <View style={styles.avatar}>
            <Shimmer h={84} circle />
          </View>
          {[0, 1].map(i => (
            <View key={i} style={styles.field}>
              <Shimmer w={70} h={11} />
              <Shimmer h={44} r={12} />
            </View>
          ))}
          <View style={styles.phone}>
            <Shimmer w={90} h={11} />
            <Shimmer w={170} h={14} />
          </View>
        </ShimmerGroup>
      </Section>
    </Screen>
  );
}

function EditProfileForm({ navigation }: RootStackScreenProps<'EditProfile'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { profile, updateProfile } = useAccount();
  const emailRef = useRef<TextInputInstance>(null);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);

  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (saving) return;
    if (!name.trim()) {
      showSnackbar({ message: 'Please enter your name', type: 'error' });
      return;
    }
    if (email.trim() && !EMAIL_RE.test(email.trim())) {
      showSnackbar({ message: 'Please enter a valid email address', type: 'error' });
      return;
    }
    setSaving(true);
    const saved = await updateProfile({ name: name.trim(), email: email.trim() });
    setSaving(false);
    if (!saved) return;
    showSnackbar({ message: 'Profile updated', type: 'success' });
    navigation.goBack();
  };

  return (
    <Screen
      gutter
      header={HEADER}
      footer={
        <StickyFooter>
          <PillButton title="Save Profile" size="lg" icon="check" fullWidth onPress={save} />
        </StickyFooter>
      }
    >
      <Section variant="page" first contentStyle={styles.form}>
        <View style={styles.avatar}>
          <Avatar source={profile.avatar} size={84} borderColor={brand.pinkCard} borderWidth={3} />
        </View>
        <TextField
          label="Full name"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          textContentType="name"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => emailRef.current?.focus()}
        />
        <TextField
          ref={emailRef}
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
          returnKeyType="done"
          onSubmitEditing={save}
        />
        <View style={styles.phone}>
          <AppText size={12.5} color={brand.textMuted}>
            Mobile number
          </AppText>
          <View style={styles.phoneRow}>
            <AppText size={15} weight="semibold">
              {profile.phone}
            </AppText>
            <Icon name="shieldCheck" size={16} color="success" strokeWidth={2} />
            <AppText size={12.5} weight="semibold" color="success">
              Verified
            </AppText>
          </View>
        </View>
      </Section>
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  form: { gap: s(14) },
  avatar: { alignItems: 'center', paddingVertical: s(6) },
  phone: { gap: s(6) },
  field: { gap: s(6) },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: s(6) },
}));
