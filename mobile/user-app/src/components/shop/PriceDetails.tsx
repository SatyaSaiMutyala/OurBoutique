import { View } from 'react-native';
import { brand, colors, createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { BrandCard } from '../brand';
import { AppText, Icon } from '../common';

type RowProps = { label: string; value: string; tone?: string; strong?: boolean };

function Row({ label, value, tone = brand.text, strong }: RowProps) {
  const styles = useStyles();
  const size = strong ? 16 : 14.5;
  return (
    <View style={styles.row}>
      <AppText size={size} weight={strong ? 'bold' : 'regular'} color={strong ? brand.text : brand.textMuted} style={styles.label}>
        {label}
      </AppText>
      <AppText size={size} weight={strong ? 'bold' : 'medium'} color={tone}>
        {value}
      </AppText>
    </View>
  );
}

type Props = { mrpTotal: number; total: number; count: number; title?: string; totalLabel?: string };

/** Bill card of the shop (bag, checkout, order): MRP · discount · free delivery · total. No platform fee. */
export function PriceDetails({ mrpTotal, total, count, title = 'Price details', totalLabel = 'Total amount' }: Props) {
  const styles = useStyles();
  const discount = mrpTotal - total;
  return (
    <BrandCard style={styles.card}>
      <AppText family="serif" weight="bold" size={18} color={brand.heading} style={styles.title}>
        {title}
      </AppText>
      <Row label={`Total MRP (${count} item${count === 1 ? '' : 's'})`} value={formatINR(mrpTotal)} />
      {discount > 0 ? <Row label="Discount on MRP" value={`− ${formatINR(discount)}`} tone={colors.success} /> : null}
      <Row label="Delivery" value="Free" tone={colors.success} />
      <View style={styles.divider} />
      <Row label={totalLabel} value={formatINR(total)} strong />
    </BrandCard>
  );
}

/** Green "You save ₹X on this order" strip. */
export function SavingsBanner({ savings, past }: { savings: number; past?: boolean }) {
  const styles = useStyles();
  if (savings <= 0) return null;
  return (
    <View style={styles.savings}>
      <Icon name="tag" size={18} color="success" strokeWidth={2} />
      <AppText size={14} weight="semibold" color="promoText">
        {`You ${past ? 'saved' : 'save'} ${formatINR(savings)} on this order`}
      </AppText>
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  card: { paddingVertical: s(14), paddingHorizontal: s(16), gap: s(10) },
  title: { marginBottom: s(2) },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: s(12) },
  label: { flexShrink: 1 },
  divider: { borderTopWidth: 1, borderTopColor: colors.borderStrong, marginVertical: s(2) },
  savings: { flexDirection: 'row', alignItems: 'center', gap: s(8), paddingVertical: s(10), paddingHorizontal: s(14), borderRadius: s(12), backgroundColor: colors.successTint },
}));
