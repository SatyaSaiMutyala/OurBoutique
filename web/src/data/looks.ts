import { images } from '../assets/images';
import type { Look } from '../types/models';

/** Style inspiration / lookbook. "Get this stitched →" starts a booking with this look as the reference photo. */
export const looks: Look[] = [
  { id: 'pink-chikankari', title: 'Pink chikankari kurti', boutiqueId: 'ritu-designer-studio', categoryId: 'kurti-set', price: 1000, image: images.looks.pinkChikankari },
  { id: 'green-silk-blouse', title: 'Green silk blouse', boutiqueId: 'sri-vani', categoryId: 'blouse', price: 700, image: images.looks.greenSilkBlouse },
  { id: 'gold-maggam-blouse', title: 'Gold maggam blouse', boutiqueId: 'sri-vani', categoryId: 'saree-blouse', price: 800, image: images.looks.goldMaggamBride },
  { id: 'emerald-zari-blouse', title: 'Emerald zari blouse', boutiqueId: 'sri-vani', categoryId: 'blouse', price: 800, image: images.looks.emeraldZariBlouse },
  { id: 'bridal-lehenga', title: 'Bridal lehenga choli', boutiqueId: 'elegant-trends', categoryId: 'lehenga', price: 2500, image: images.looks.bridalLehenga },
  { id: 'festive-anarkali', title: 'Festive anarkali', boutiqueId: 'trendy-stitches', categoryId: 'anarkali', price: 1500, image: images.looks.festiveAnarkali },
  { id: 'maggam-saree-blouse', title: 'Saree blouse with maggam', boutiqueId: 'sri-vani', categoryId: 'saree-blouse', price: 800, image: images.looks.maggamSareeBlouse },
  { id: 'wine-gown', title: 'Wine gown', boutiqueId: 'ritu-designer-studio', categoryId: 'gown', price: 1800, image: images.looks.wineGown },
];

export const findLook = (id: string | null | undefined) => looks.find(l => l.id === id);
