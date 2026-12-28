import { apiClient, USE_MOCKS, readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_GALLERY } from '../data/mockData';

const STORE_KEY = 'gallery';

export const galleryService = {
  async getGallery(category = 'All') {
    if (USE_MOCKS) {
      const list = readMockStore(STORE_KEY, MOCK_GALLERY);
      const filtered = category && category !== 'All' ? list.filter((g) => g.category === category) : list;
      return mockSuccess(filtered);
    }
    return apiClient.get('/gallery', { params: category && category !== 'All' ? { category } : undefined });
  },

  async saveGalleryItem(item) {
    if (USE_MOCKS) {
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
    }
    return item.id ? apiClient.put(`/gallery/${item.id}`, item) : apiClient.post('/gallery', item);
  },

  async deleteGalleryItem(id) {
    if (USE_MOCKS) {
      const list = readMockStore(STORE_KEY, MOCK_GALLERY).filter((g) => g.id !== id);
      writeMockStore(STORE_KEY, list);
      return mockSuccess({ id });
    }
    return apiClient.delete(`/gallery/${id}`);
  },
};
