import { useRef, useState } from 'react';
import { Animated, LayoutAnimation, View, type StyleProp, type ViewStyle } from 'react-native';
import { brand, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { AppText, Icon, PressableScale } from '../common';
import { BrandCard } from '../brand';

export type BillLine = {
  label: string;
  amount: number;
  /** total = bold plum value. */
  emphasis?: 'total';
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

/** One bill line — label left, ₹ amount right (₹0 reads "Free", a coupon reads "−₹100" in green). */
function BillRow({ line }: { line: BillLine }) {
  const styles = useStyles();
  const total = line.emphasis === 'total';
  const free = line.amount === 0 && !total;
  const discount = line.amount < 0;
  return (
    <>
      {line.dividerBefore ? <View style={styles.divider} /> : null}
      <View style={styles.row}>
        <AppText size={total ? 15.5 : 14} weight={total ? 'bold' : 'regular'} color={total ? brand.text : brand.textMuted} style={styles.label}>
          {line.label}
        </AppText>
        <AppText size={total ? 17 : 14} weight={total ? 'bold' : 'semibold'} color={free || discount ? 'success' : total ? brand.plum : brand.text} align="right">
          {free ? 'Free' : discount ? `−${formatINR(-line.amount)}` : formatINR(line.amount)}
        </AppText>
      </View>
    </>
  );
}

/** Collapsible white "Bill details" card. */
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
      <AppText family="serif" size={19} weight="bold" color={brand.heading}>
        {title}
      </AppText>
      {collapsible ? (
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Icon name="chevronDown" size={20} color={brand.magenta} strokeWidth={2.2} />
        </Animated.View>
      ) : null}
    </>
  );

  return (
    <BrandCard tone="white" style={style}>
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
    </BrandCard>
  );
}

const useStyles = createStyles(({ s }) => ({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: s(14), paddingHorizontal: s(16) },
  body: { paddingHorizontal: s(16), paddingBottom: s(12) },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: s(12), paddingVertical: s(6) },
  label: { flexShrink: 1 },
  divider: { borderTopWidth: 1, borderStyle: 'dashed', borderColor: brand.cardBorder, marginTop: s(8), marginBottom: s(4) },
}));
