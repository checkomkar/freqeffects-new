import type { MetadataRoute } from 'next';
import { categories, products } from '@/lib/catalog';
import { guides } from '@/lib/guides';
import { policies } from '@/lib/policies';
import { site } from '@/lib/site';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...['', '/shop', '/build', '/guides', '/about', '/contact', '/track'].map((p) => ({ url: site.url + p })),
    ...categories.map((c) => ({ url: `${site.url}/cables/${c.slug}` })),
    ...products.map((p) => ({ url: `${site.url}/products/${p.slug}`, images: [site.url + p.image] })),
    ...guides.map((g) => ({ url: `${site.url}/guides/${g.slug}`, lastModified: g.date })),
    ...Object.keys(policies).map((s) => ({ url: `${site.url}/policies/${s}` })),
  ];
}
