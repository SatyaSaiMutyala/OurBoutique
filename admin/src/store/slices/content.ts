import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { seedContent } from '../../data/content';
import type { Banner, Content, Faq, Look, ShopCategory } from '../../types/models';

type ListKey = 'banners' | 'looks' | 'faqs';
type ListItem = { banners: Banner; looks: Look; faqs: Faq };

const content = createSlice({
  name: 'content',
  initialState: seedContent,
  reducers: {
    saveItem: <K extends ListKey>(s: Content, a: PayloadAction<{ list: K; item: ListItem[K] }>) => {
      const list = s[a.payload.list] as ListItem[K][];
      const i = list.findIndex(x => x.id === a.payload.item.id);
      if (i >= 0) list[i] = a.payload.item;
      else list.unshift(a.payload.item);
    },
    removeItem: (s, a: PayloadAction<{ list: ListKey; id: string }>) => {
      const list = s[a.payload.list] as { id: string }[];
      const i = list.findIndex(x => x.id === a.payload.id);
      if (i >= 0) list.splice(i, 1);
    },
    toggleItem: (s, a: PayloadAction<{ list: 'banners' | 'looks'; id: string }>) => {
      const x = (s[a.payload.list] as { id: string; active: boolean }[]).find(i => i.id === a.payload.id);
      if (x) x.active = !x.active;
    },
    updateShopCategory: (s, a: PayloadAction<{ id: ShopCategory['id']; patch: Partial<ShopCategory> }>) => {
      const c = s.shopCategories.find(x => x.id === a.payload.id);
      if (c) Object.assign(c, a.payload.patch);
    },
    setPopularSearches: (s, a: PayloadAction<string[]>) => {
      s.popularSearches = a.payload;
    },
    setSupport: (s, a: PayloadAction<Content['support']>) => {
      s.support = a.payload;
    },
    setPolicies: (s, a: PayloadAction<Content['policies']>) => {
      s.policies = a.payload;
    },
  },
});

export const { saveItem, removeItem, toggleItem, updateShopCategory, setPopularSearches, setSupport, setPolicies } = content.actions;
export default content.reducer;
