import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
/** Search engines and AI assistants are all welcome. Only checkout pages are kept out. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/thanks'] }, sitemap: `${site.url}/sitemap.xml` };
}
