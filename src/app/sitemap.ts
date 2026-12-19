import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    {
      url: 'https://portfolioopek.vercel.app',
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: 'https://portfolioopek.vercel.app/cv',
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
  ];
}
