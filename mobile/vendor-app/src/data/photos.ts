import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';
import { assetKey } from '../contract';

const { shop, people, progress, products, designs, fabrics } = images;

/**
 * Pictures of the sample boutiques that the API names by key ("asset:gallery/redBlouse"). This app
 * bundles fewer pictures than the customer app, so close ones stand in. Uploaded photos are URLs.
 */
const ASSETS: Record<string, ImageSourcePropType> = {
  'person/lakshmi': people.lakshmiDevi,
  'person/young': people.snehaReddy,
  'person/elder': people.kamalaRao,
  'gallery/shopInside': shop.inside,
  'gallery/ritu': shop.front,
  'gallery/manju': shop.front,
  'gallery/trendy': shop.front,
  'gallery/elegant': shop.front,
  'gallery/pinkKurti': products.pinkKurti,
  'gallery/kurti': products.catKurtis,
  'gallery/orderKurthi': products.catKurtis,
  'gallery/blouse': products.catBlouses,
  'gallery/sareeBlouse': products.catBlouses,
  'gallery/redBlouse': progress.blouse1,
  'gallery/maggamSareeBlouse': progress.blouse1,
  'gallery/goldMaggamBride': progress.blouse1,
  'gallery/emeraldZariBlouse': progress.blouse2,
  'gallery/greenSilkBlouse': progress.blouse2,
  'gallery/orderBlouse': progress.blouse2,
  'gallery/ref1': designs.reference1,
  'gallery/ref2': designs.reference1,
  'gallery/ref3': designs.reference1,
  'gallery/pinkChikankari': fabrics.pink,
};

/** A photo the API sent → an image source (undefined when there is none). */
export function photoSource(ref: string | null | undefined): ImageSourcePropType | undefined {
  if (!ref) return undefined;
  const key = assetKey(ref);
  if (key === null) return { uri: ref };
  if (key.startsWith('cover/')) return key === 'cover/shop-inside' ? shop.inside : shop.front;
  return ASSETS[key] ?? (key.startsWith('person/') ? people.lakshmiDevi : products.catBlouses);
}
