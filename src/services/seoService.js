import { readMockStore, writeMockStore, mockSuccess } from './apiClient';
import { MOCK_SEO_RECORDS } from '../data/mockData';

const STORE_KEY = 'seo_records';

export const seoService = {
  async getAllSeoMeta() {
    return mockSuccess(readMockStore(STORE_KEY, MOCK_SEO_RECORDS));
  },

  async getSeoMetaByRoute(routePath) {
    const list = readMockStore(STORE_KEY, MOCK_SEO_RECORDS);
    return mockSuccess(list.find((s) => s.routePath === routePath) || null);
  },

  async saveSeoMeta(record) {
    const list = readMockStore(STORE_KEY, MOCK_SEO_RECORDS);
    const idx = list.findIndex((s) => s.routePath === record.routePath);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...record };
    } else {
      list.push(record);
    }
    writeMockStore(STORE_KEY, list);
    return mockSuccess(record, 'SEO metadata saved');
  },

  generateSitemapXml(baseUrl = 'https://eaglecabs.in', dynamicPaths = []) {
    const staticPaths = ['/', '/about', '/fleet', '/packages', '/routes', '/drive-with-us', '/gallery', '/contact', '/terms', '/privacy'];
    const allPaths = Array.from(new Set([...staticPaths, ...dynamicPaths]));
    const urls = allPaths
      .map(
        (path) => `  <url>\n    <loc>${baseUrl.replace(/\/$/, '')}${path}</loc>\n    <changefreq>${path === '/' ? 'daily' : 'weekly'}</changefreq>\n    <priority>${path === '/' ? '1.0' : '0.8'}</priority>\n  </url>`
      )
      .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
  },
};
