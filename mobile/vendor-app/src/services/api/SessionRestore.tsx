import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../../theme';
import { restoreSession } from './session';

/**
 * Reads the saved login from secure storage before the account and screens start (a few
 * milliseconds), so a partner who is logged in opens straight to their boutique.
 */
export function SessionRestore({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    restoreSession().finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);
  if (!ready) return <View style={styles.blank} />;
  return children;
}

const styles = StyleSheet.create({ blank: { flex: 1, backgroundColor: colors.background } });
