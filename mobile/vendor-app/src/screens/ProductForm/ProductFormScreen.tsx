import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Chip, Section, TextField } from '../../components/common';
import { useSnackbar } from '../../components/feedback';
import { GradientHeader, Screen, StickyFooter } from '../../components/layout';
import { KeyValueRow } from '../../components/orders';
import { ProductPhotosField } from '../../components/products';
import { PRODUCT_LIMITS, SHOP_CATEGORY_IDS, SHOP_CATEGORY_NAMES, SIZES, discountPct, type Size } from '../../contract';
import { DRESS_COMMISSION_PCT, customerPriceOf } from '../../data/products';
import type { RootStackScreenProps } from '../../navigation/types';
import { useProducts } from '../../store';
import { createStyles } from '../../theme';
import { formatINR } from '../../utils/format';
import { digitsOnly, draftOf, emptyDraft, parseDraft, type ProductDraft } from '../../utils/products';

/** Add a ready-made dress, or edit one (price, stock, photos …). */
export default function ProductFormScreen({ navigation, route }: RootStackScreenProps<'ProductForm'>) {
  const styles = useStyles();
  const { showSnackbar } = useSnackbar();
  const { getProduct, addProduct, updateProduct, deleteProduct } = useProducts();
  // Fixed while the form is open (deleting must not turn it into an "add" form).
  const [editing] = useState(() => getProduct(route.params?.productId));
  const [draft, setDraft] = useState<ProductDraft>(() => (editing ? draftOf(editing) : emptyDraft));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = (patch: Partial<ProductDraft>) => setDraft(d => ({ ...d, ...patch }));

  const price = Number(draft.price);
  const customerPrice = customerPriceOf(price);
  const off = discountPct({ price: customerPrice, mrp: Number(draft.mrp) });

  const toggleSize = (size: Size) =>
    // Kept in XS → XXL order whatever order they are tapped in.
    setDraft(d => ({ ...d, sizes: SIZES.filter(x => (x === size ? !d.sizes.includes(x) : d.sizes.includes(x))) }));

  const save = () => {
    const result = parseDraft(draft);
    if ('error' in result) {
      showSnackbar({ message: result.error, type: 'error' });
      return;
    }
    if (editing) {
      updateProduct(editing.id, result.product);
      showSnackbar({ message: `${result.product.name} saved`, type: 'success' });
    } else {
      addProduct(result.product);
      showSnackbar({
        message: result.product.stock ? `${result.product.name} is on sale now` : `${result.product.name} added · sold out until you add stock`,
        type: 'success',
      });
    }
    navigation.goBack();
  };

  const remove = () => {
    if (!editing) return;
    deleteProduct(editing.id);
    showSnackbar({ message: `${editing.name} deleted`, type: 'info' });
    navigation.goBack();
  };

  return (
    <Screen
      header={<GradientHeader title={editing ? 'Edit product' : 'Add product'} subtitle="Your ready-made dress · we deliver it" />}
      footer={
        <StickyFooter>
          <Button title={editing ? 'Save changes' : 'Publish product'} onPress={save} />
        </StickyFooter>
      }
    >
      <Section title="Photos" first>
        <ProductPhotosField
          photos={draft.photos}
          onAdd={added => setDraft(d => ({ ...d, photos: [...d.photos, ...added].slice(0, PRODUCT_LIMITS.photos) }))}
          onRemove={index => setDraft(d => ({ ...d, photos: d.photos.filter((_, i) => i !== index) }))}
        />
      </Section>

      <Section title="Dress details" animateIndex={1} contentStyle={styles.fields}>
        <TextField
          label="Dress name"
          accessibilityLabel="Dress name"
          placeholder="Pink Embroidered Kurti"
          value={draft.name}
          onChangeText={name => set({ name })}
          maxLength={PRODUCT_LIMITS.nameMax}
          autoCapitalize="words"
          returnKeyType="done"
        />
        <View style={styles.group}>
          <AppText size={12.5} color="textMuted">
            Category
          </AppText>
          <View style={styles.chips}>
            {SHOP_CATEGORY_IDS.map(id => (
              <Chip key={id} label={SHOP_CATEGORY_NAMES[id]} selected={draft.categoryId === id} onPress={() => set({ categoryId: id })} />
            ))}
          </View>
        </View>
        <View style={styles.group}>
          <AppText size={12.5} color="textMuted">
            Sizes you have
          </AppText>
          <View style={styles.chips}>
            {SIZES.map(size => (
              <Chip key={size} label={size} selected={draft.sizes.includes(size)} onPress={() => toggleSize(size)} />
            ))}
          </View>
        </View>
        <TextField
          label="Fabric (optional)"
          accessibilityLabel="Fabric"
          placeholder="Cotton silk"
          value={draft.fabric}
          onChangeText={fabric => set({ fabric })}
          maxLength={40}
          returnKeyType="done"
        />
        <TextField
          label="Description (optional)"
          accessibilityLabel="Description"
          placeholder="Work, colour, what is included…"
          value={draft.description}
          onChangeText={description => set({ description })}
          maxLength={400}
          multiline
        />
      </Section>

      <Section title="Price & stock" animateIndex={2} contentStyle={styles.fields}>
        <View style={styles.row}>
          <TextField
            label="Your price (₹)"
            accessibilityLabel="Your price"
            placeholder="695"
            value={draft.price}
            onChangeText={text => set({ price: digitsOnly(text) })}
            keyboardType="number-pad"
            maxLength={6}
            containerStyle={styles.half}
          />
          <TextField
            label="MRP (₹, optional)"
            accessibilityLabel="MRP"
            placeholder="1599"
            value={draft.mrp}
            onChangeText={text => set({ mrp: digitsOnly(text) })}
            keyboardType="number-pad"
            maxLength={6}
            containerStyle={styles.half}
          />
        </View>
        <TextField
          label="Pieces in stock"
          accessibilityLabel="Pieces in stock"
          placeholder="10"
          value={draft.stock}
          onChangeText={text => set({ stock: digitsOnly(text) })}
          keyboardType="number-pad"
          maxLength={3}
        />
        {price > 0 ? (
          <View>
            <KeyValueRow label="You earn per piece" value={formatINR(price)} valueColor="success" valueWeight="bold" />
            <KeyValueRow label={`Platform commission (${DRESS_COMMISSION_PCT}%)`} value={`+ ${formatINR(customerPrice - price)}`} />
            <KeyValueRow label="Customers pay" value={off ? `${formatINR(customerPrice)} (${off}% off)` : formatINR(customerPrice)} valueWeight="bold" />
          </View>
        ) : null}
      </Section>

      {editing ? (
        <Section animateIndex={3}>
          {confirmDelete ? (
            <View style={styles.fields}>
              <AppText size={14} weight="semibold">
                Delete {editing.name}? Customers won’t see it any more.
              </AppText>
              <View style={styles.row}>
                <Button title="Keep it" size="md" variant="soft" fullWidth={false} style={styles.half} onPress={() => setConfirmDelete(false)} />
                <Button title="Yes, delete" size="md" variant="outline" fullWidth={false} style={styles.half} onPress={remove} />
              </View>
            </View>
          ) : (
            <Button title="Delete product" size="md" variant="ghost" iconLeft="trash" onPress={() => setConfirmDelete(true)} />
          )}
        </Section>
      ) : null}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  fields: { gap: s(14) },
  group: { gap: s(8) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: s(8) },
  row: { flexDirection: 'row', gap: s(12) },
  half: { flex: 1 },
}));
