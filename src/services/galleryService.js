import { apiClient } from './apiClient';

export const galleryService = {
  async getGallery() {
    return apiClient.get('/gallery');
  },

  async saveGalleryItem(item) {
    if (item?.id) {
      const { id, ...payload } = item;
      return apiClient.put(`/gallery/${id}`, payload);
    }
    return apiClient.post('/gallery', item);
  },

  async deleteGalleryItem(id) {
    return apiClient.delete(`/gallery/${id}`);
  },
};
