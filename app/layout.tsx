import type { Metadata, Viewport } from 'next';
import { Archivo, Instrument_Sans } from 'next/font/google';
import Link from 'next/link';
import { Analytics } from '@/components/Analytics';
import { CartLink } from '@/components/CartLink';
import { CustomOrder } from '@/components/CustomOrder';
import { JsonLd } from '@/components/JsonLd';
import { categories } from '@/lib/catalog';
import { site } from '@/lib/site';
import './globals.css';

const archivo = Archivo({ subsets: ['latin', 'latin-ext'], axes: ['wdth'], variable: '--font-archivo' });
const instrument = Instrument_Sans({ subsets: ['latin', 'latin-ext'], variable: '--font-instrument' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'FreqEffects | Handmade guitar and studio cables in India', template: '%s | FreqEffects' },
  description: site.description,
  openGraph: { type: 'website', siteName: site.name, locale: 'en_IN', images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'A FreqEffects jack plug on black' }] },
  twitter: { card: 'summary_large_image' },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION, ...(process.env.BING_SITE_VERIFICATION && { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } }) },
};
export const viewport: Viewport = { themeColor: '#000000' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${archivo.variable} ${instrument.variable}`}>
      <body>
        <a href="#main" className="btn btn-red absolute left-4 top-3 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
        <header className="sticky top-0 z-40 bg-black text-white">
          <div className="wrap flex h-16 items-center justify-between gap-5">
            <Link href="/" aria-label="FreqEffects home" className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/fqfx-mark-white.svg" alt="FreqEffects" width={150} height={44} className="h-9 w-auto sm:h-11" />
            </Link>
            <nav aria-label="Main" className="flex items-center gap-4 sm:gap-8">
              <Link href="/shop" className="hover:underline">Shop</Link>
              <Link href="/build" className="hover:underline"><span className="sm:hidden">Build</span><span className="hidden sm:inline">Build a cable</span></Link>
              <Link href="/guides" className="hidden hover:underline sm:inline">Guides</Link>
              <Link href="/about" className="hidden hover:underline sm:inline">About</Link>
              <CartLink />
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="bg-black text-white">
          <div className="wrap grid gap-x-10 gap-y-12 py-16 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/fqfx-primary-white.svg" alt="FreqEffects. Precision. Performance. Pure sound." width={320} height={134} className="-ml-1.5 w-72 max-w-full" loading="lazy" />
              <p className="mt-6 max-w-[34ch] text-white/80">Audio cables soldered by hand in India.</p>
            </div>
            <FooterList title="Shop" links={[...categories.map((c) => [c.title, `/cables/${c.slug}`] as [string, string]), ['Build a cable', '/build']]} />
            <FooterList title="Learn" links={[['Guides', '/guides'], ['Hear cable length', '/#tone'], ['About', '/about'], ['Contact', '/contact']]} />
            <FooterList title="Orders" links={[['Track your order', '/track'], ['Shipping', '/policies/shipping'], ['Returns', '/policies/returns'], ['Warranty', '/policies/warranty'], ['Privacy', '/policies/privacy'], ['Terms', '/policies/terms']]} />
          </div>
          <div className="wrap border-t border-white/25 pb-24 pt-6 text-[.95rem] text-white/75">
            <p className="max-w-[95ch]">Neutrik, Mogami, Klotz, Belden and Spectra are trademarks of their owners. We use their parts and are not affiliated with them.</p>
            {site.profiles.length > 0 && <p className="mt-3 flex gap-5">{site.profiles.map((p) => <a key={p.url} href={p.url} className="link">{p.label}</a>)}</p>}
          </div>
        </footer>
        {(site.whatsapp || site.email) && <CustomOrder whatsapp={site.whatsapp} email={site.email} />}
        {site.gaId && <Analytics id={site.gaId} />}
        <JsonLd data={{ '@graph': [
          { '@type': 'OnlineStore', '@id': `${site.url}/#store`, name: site.name, alternateName: 'FQFX', url: site.url, logo: `${site.url}/apple-icon.png`, image: `${site.url}/og.jpg`, description: site.description, areaServed: 'IN', slogan: 'Precision. Performance. Pure sound.', ...(site.email && { email: site.email }), ...(site.whatsapp && { telephone: `+${site.whatsapp}` }), ...(site.profiles.length && { sameAs: site.profiles.map((p) => p.url) }) },
          { '@type': 'WebSite', '@id': `${site.url}/#website`, url: site.url, name: site.name, publisher: { '@id': `${site.url}/#store` }, inLanguage: 'en-IN' },
        ] }} />
      </body>
    </html>
  );
}

function FooterList({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <nav aria-label={title}>
      <h2 className="!text-lg !tracking-normal">{title}</h2>
      <ul className="mt-3">{links.map(([l, h]) => <li key={h}><Link href={h} className="inline-block py-1.5 text-white/85 hover:underline">{l}</Link></li>)}</ul>
    </nav>
  );
}
