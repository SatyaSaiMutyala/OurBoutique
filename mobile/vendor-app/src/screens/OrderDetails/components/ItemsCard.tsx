import { useState } from 'react';
import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Avatar, Icon, PressableScale, Section } from '../../../components/common';
import { ResponsiveGrid } from '../../../components/layout';
import { KeyValueRow } from '../../../components/orders';
import { measurementRows, measurementSummary } from '../../../contract';
import { ADVANCE_PCT } from '../../../contract';
import { advanceOf, balanceOf, formatINR, itemMeasurement, orderExtras, orderValue } from '../../../utils';
import type { OrderItem, VendorOrder } from '../../../types/models';

type ItemRowProps = { item: OrderItem; values?: number[]; person?: string; expanded: boolean; onToggle: () => void };

/** One item: person, "To be measured at visit" or the measurement summary (tap to see all 8). */
function ItemRow({ item, values, person, expanded, onToggle }: ItemRowProps) {
  const styles = useStyles();
  const who = person ?? item.person;
  const head = (
    <>
      <Avatar source={item.personAvatar} size={40} />
      <View style={styles.grow}>
        <AppText size={14.5} weight="bold">
          {`${item.name} · ${who}`}
        </AppText>
        {item.design ? (
          <AppText size={12} color={item.design.kind === 'quote' ? 'accent' : 'textMuted'} numberOfLines={1}>
            {item.design.kind === 'quote'
              ? item.design.charge
                ? `${item.design.name} · +${formatINR(item.design.charge)} quoted`
                : `${item.design.name} · quote at visit`
              : item.design.charge
                ? `${item.design.name} · +${formatINR(item.design.charge)}`
                : item.design.name}
          </AppText>
        ) : null}
        {values ? (
          <AppText size={12.5} color="textMuted">
            {measurementSummary(values)}
          </AppText>
        ) : (
          <AppText size={12.5} color="textSubtle">
            To be measured at visit
          </AppText>
        )}
      </View>
      <View style={styles.right}>
        <AppText size={14} weight="bold">
          {formatINR(item.price)}
        </AppText>
        {values ? (
          <View style={expanded && styles.flip}>
            <Icon name="chevronDown" size={16} color="textMuted" strokeWidth={2} />
          </View>
        ) : null}
      </View>
    </>
  );

  if (!values) {
    return (
      <View style={[styles.item, styles.head]} accessible accessibilityLabel={`${item.name} for ${who}, to be measured at visit`}>
        {head}
      </View>
    );
  }

  return (
    <View style={styles.item}>
      <PressableScale
        onPress={onToggle}
        activeScale={0.99}
        accessibilityState={{ expanded }}
        accessibilityLabel={`${item.name} for ${who}, ${measurementSummary(values)}. ${expanded ? 'Hide' : 'Show'} all measurements`}
        style={styles.head}
      >
        {head}
      </PressableScale>
      {expanded ? (
        <ResponsiveGrid columns={{ phone: 2, tablet: 4 }} gap={8} style={styles.grid}>
          {measurementRows(values).map(r => (
            <View key={r.label} style={styles.cell}>
              <AppText size={11.5} color="textMuted" numberOfLines={1}>
                {r.label}
              </AppText>
              <AppText size={14} weight="bold">
                {r.value}
              </AppText>
            </View>
          ))}
        </ResponsiveGrid>
      ) : null}
    </View>
  );
}

/** "Items & measurements" with per-item price, the tailor's measurements, extras and the order value. */
export function ItemsCard({ order }: { order: VendorOrder }) {
  const styles = useStyles();
  const [open, setOpen] = useState<number | null>(null);
  const taken = order.measurements;
  const measured = order.items.some((_, i) => itemMeasurement(order, i));

  return (
    <Section title="Items & measurements" animateIndex={2} padded={false}>
      {order.items.map((item, i) => {
        const m = itemMeasurement(order, i);
        return (
          <ItemRow
            key={`${item.person}-${i}`}
            item={item}
            values={m?.values}
            person={m?.person}
            expanded={open === i}
            onToggle={() => setOpen(o => (o === i ? null : i))}
          />
        );
      })}
      {measured && taken ? (
        <View style={styles.takenBy}>
          <Icon name="shieldCheck" size={16} color="white" fill="success" strokeWidth={2} />
          <AppText size={12} color="textMuted" style={styles.grow}>
            {`Measured by ${taken.takenBy} · ${taken.takenOn} · tap an item for all measurements`}
          </AppText>
        </View>
      ) : null}
      <View style={styles.totals}>
        {orderExtras(order).map(e => (
          <KeyValueRow key={e.label} label={e.label} value={formatINR(e.amount)} />
        ))}
        <KeyValueRow label="Order value" value={formatINR(orderValue(order))} valueColor="primary" valueWeight="bold" />
        {order.measurements ? (
          <KeyValueRow
            label={`Customer pays ${ADVANCE_PCT}% after measurements + rest at delivery`}
            value={`${formatINR(advanceOf(order))} + ${formatINR(balanceOf(order))}`}
          />
        ) : null}
      </View>
    </Section>
  );
}

const useStyles = createStyles(({ s }) => ({
  item: { borderTopWidth: 1, borderTopColor: colors.border },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
    paddingVertical: s(10),
    paddingHorizontal: s(16),
  },
  grow: { flex: 1 },
  right: { flexDirection: 'row', alignItems: 'center', gap: s(6) },
  flip: { transform: [{ rotate: '180deg' }] },
  grid: { paddingHorizontal: s(16), paddingBottom: s(12) },
  cell: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: s(10),
    paddingVertical: s(8),
    paddingHorizontal: s(10),
    gap: s(2),
  },
  takenBy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(8),
    paddingVertical: s(10),
    paddingHorizontal: s(16),
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.ordStampTint,
  },
  totals: { paddingTop: s(4), paddingBottom: s(12), paddingHorizontal: s(16), borderTopWidth: 1, borderTopColor: colors.border },
}));
