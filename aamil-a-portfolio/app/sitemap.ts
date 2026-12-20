import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/profile';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: new Date('2026-12-18'),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];
}
