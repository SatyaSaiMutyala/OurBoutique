import { useRef, useState } from 'react';
import { Animated, LayoutAnimation, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { AppText, Divider, Icon, PressableScale } from '../common';
import { KeyValueRow } from './KeyValueRow';

export type BillLine = {
  label: string;
  amount: number;
  /** total = bold value · highlight = bold brand-coloured value. */
  emphasis?: 'total' | 'highlight';
  /** Draws a divider above this line. */
  dividerBefore?: boolean;
};

export type BillDetailsProps = {
  lines: BillLine[];
  title?: string;
  /** Header toggles the rows (design: <details open>). */
  collapsible?: boolean;
  initiallyOpen?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** One bill line — label left, ₹ amount right (a waived ₹0 line reads "Free"). */
export function BillRow({ line }: { line: BillLine }) {
  const styles = useStyles();
  const free = line.amount === 0 && !line.emphasis;
  return (
    <>
      {line.dividerBefore ? <Divider style={styles.divider} /> : null}
      <KeyValueRow
        label={line.label}
        value={free ? 'Free' : formatINR(line.amount)}
        valueWeight={line.emphasis ? 'bold' : 'semibold'}
        valueColor={free ? 'success' : line.emphasis === 'highlight' ? 'primary' : 'text'}
      />
    </>
  );
}

/** White "Bill details" band with an optional collapsible header. */
export function BillDetails({ lines, title = 'Bill details', collapsible = true, initiallyOpen = true, style }: BillDetailsProps) {
  const styles = useStyles();
  const [open, setOpen] = useState(initiallyOpen);
  const rotation = useRef(new Animated.Value(initiallyOpen ? 1 : 0)).current;

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    Animated.timing(rotation, { toValue: open ? 0 : 1, duration: 220, useNativeDriver: true }).start();
    setOpen(o => !o);
  };

  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] });

  const header = (
    <>
      <AppText size={15} weight="bold">
        {title}
      </AppText>
      {collapsible ? (
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Icon name="chevronDown" size={18} color="primary" strokeWidth={2} />
        </Animated.View>
      ) : null}
    </>
  );

  return (
    <View style={[styles.root, style]}>
      {collapsible ? (
        <PressableScale
          onPress={toggle}
          activeScale={0.99}
          accessibilityLabel={title}
          accessibilityState={{ expanded: open }}
          style={styles.header}
        >
          {header}
        </PressableScale>
      ) : (
        <View style={styles.header}>{header}</View>
      )}
      {open ? (
        <View style={styles.body}>
          {lines.map(line => (
            <BillRow key={line.label} line={line} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  root: { backgroundColor: colors.surface },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: s(14), paddingHorizontal: s(16) },
  body: { paddingHorizontal: s(16), paddingBottom: s(12) },
  divider: { marginVertical: s(6) },
}));
