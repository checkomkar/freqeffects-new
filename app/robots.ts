import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
/** Search engines and AI assistants are all welcome. Only the checkout code is kept out; the cart and thank-you pages ask not to be listed. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${site.url}/sitemap.xml` };
}
