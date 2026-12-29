import { readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_GALLERY } from '../data/mockData';

const STORE_KEY = 'gallery';

export const galleryService = {
  async getGallery(category = 'All') {
    let list = readMockStore(STORE_KEY, MOCK_GALLERY);
    try {
      if (!localStorage.getItem('ec_mock_gallery_v3')) {
        const defaultIds = new Set(MOCK_GALLERY.map((g) => g.id));
        const customItems = list.filter((g) => !defaultIds.has(g.id));
        list = [...customItems, ...MOCK_GALLERY];
        writeMockStore(STORE_KEY, list);
        localStorage.setItem('ec_mock_gallery_v3', '1');
      }
    } catch {
      // Ignore storage errors
    }
    const filtered = category && category !== 'All' ? list.filter((g) => g.category === category) : list;
    return mockSuccess(filtered);
  },

  async saveGalleryItem(item) {
    const list = readMockStore(STORE_KEY, MOCK_GALLERY);
    if (item.id) {
      const next = list.map((g) => (g.id === item.id ? { ...g, ...item } : g));
      writeMockStore(STORE_KEY, next);
      return mockSuccess(item);
    }
    const created = { ...item, id: `gal-${Date.now()}` };
    list.unshift(created);
    writeMockStore(STORE_KEY, list);
    return mockSuccess(created);
  },

  async deleteGalleryItem(id) {
    const list = readMockStore(STORE_KEY, MOCK_GALLERY).filter((g) => g.id !== id);
    writeMockStore(STORE_KEY, list);
    return mockSuccess({ id });
  },
};
