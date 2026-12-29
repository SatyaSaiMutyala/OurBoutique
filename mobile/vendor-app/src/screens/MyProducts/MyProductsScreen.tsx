import { useState } from 'react';
import { View } from 'react-native';
import { FadeInUp } from '../../components/animations';
import { Button, InfoBanner, Tabs, type TabItem } from '../../components/common';
import { DressOrderRowsSkeleton, ProductRowsSkeleton } from '../../components/feedback';
import { GradientHeader, ResponsiveGrid, Screen, StickyFooter } from '../../components/layout';
import { ProductOrderRow, ProductRow } from '../../components/products';
import { Routes } from '../../navigation/routes';
import type { ProductsTabKey, RootStackScreenProps } from '../../navigation/types';
import { useProducts } from '../../store';
import { createStyles } from '../../theme';
import type { VendorProduct } from '../../types/models';
import { OrdersEmpty } from '../Orders/components/OrdersEmpty';

const COLUMNS = { phone: 1, tablet: 2 } as const;

/** The partner's own ready-made dresses, and customers' orders for them. */
export default function MyProductsScreen({ navigation, route }: RootStackScreenProps<'MyProducts'>) {
  const styles = useStyles();
  const { products, productOrders, loading, liveCount, toPackCount, setProductLive } = useProducts();
  const [tab, setTab] = useState<ProductsTabKey>(route.params?.tab ?? 'products');

  const tabs: TabItem<ProductsTabKey>[] = [
    { key: 'products', label: loading ? 'Products' : `Products (${products.length})` },
    { key: 'orders', label: loading ? 'Dress orders' : `Dress orders (${productOrders.length})` },
  ];

  // The provider shows the snackbar (the server's sentence once logged in).
  const toggle = (product: VendorProduct, live: boolean) => setProductLive(product.id, live);

  return (
    <Screen
      header={
        <>
          <GradientHeader title="My products" subtitle={`${liveCount} on sale · ${toPackCount} to pack`} />
          <Tabs tabs={tabs} value={tab} onChange={setTab} />
        </>
      }
      footer={
        tab === 'products' ? (
          <StickyFooter>
            <Button title="Add product" iconLeft="plus" onPress={() => navigation.navigate(Routes.ProductForm)} />
          </StickyFooter>
        ) : undefined
      }
    >
      <InfoBanner
        tone="tip"
        icon="truck"
        message={
          tab === 'products'
            ? 'Upload your ready-made dresses · customers order them in the app and we deliver'
            : 'You pack the dress · our delivery partner collects it from your shop and delivers it'
        }
      />
      {loading && !(tab === 'products' ? products.length : productOrders.length) ? (
        tab === 'products' ? (
          <ProductRowsSkeleton style={styles.list} />
        ) : (
          <DressOrderRowsSkeleton style={styles.list} />
        )
      ) : tab === 'products' ? (
        products.length ? (
          <View style={styles.list}>
            <ResponsiveGrid columns={COLUMNS}>
              {products.map((product, i) => (
                <FadeInUp key={product.id} index={Math.min(i + 1, 9)}>
                  <ProductRow
                    product={product}
                    onPress={() => navigation.navigate(Routes.ProductForm, { productId: product.id })}
                    onToggleLive={live => toggle(product, live)}
                  />
                </FadeInUp>
              ))}
            </ResponsiveGrid>
          </View>
        ) : (
          <OrdersEmpty
            icon="hanger"
            title="No products yet"
            message="Add your first ready-made dress to start selling"
          />
        )
      ) : productOrders.length ? (
        <View style={styles.list}>
          <ResponsiveGrid columns={COLUMNS}>
            {productOrders.map((order, i) => (
              <FadeInUp key={order.id} index={Math.min(i + 1, 9)}>
                <ProductOrderRow order={order} onPress={() => navigation.navigate(Routes.ProductOrder, { orderId: order.id })} />
              </FadeInUp>
            ))}
          </ResponsiveGrid>
        </View>
      ) : (
        <OrdersEmpty
          icon="hanger"
          title="No dress orders yet"
          message="When a customer buys your dress, the order shows up here"
        />
      )}
    </Screen>
  );
}

const useStyles = createStyles(({ s }) => ({
  list: { marginTop: s(8) },
}));
