# FreqEffects store

Next.js store for handmade audio cables.

```
npm install
npm run dev      # http://localhost:3000
npm test         # pricing, order safety and tone maths
npm run build
```

| To change | Edit |
| --- | --- |
| Prices, products, lengths | `lib/catalog.ts` |
| Your part costs (private, never on the site or in git) | `business/costs.ts`, then `npm run margins` |
| Logo use | white on black, `red-on-light` on white |
| Shipping fee, dispatch time, return period, social links | `lib/site.ts` |
| Shipping, returns, warranty, privacy and terms text | `lib/policies.ts` |
| Guides | `lib/guides.ts` |
| Product photos | `public/images/cables/` (keep the same file names) |
| Landing page wording and timing | `components/PlugFilm.tsx`, `app/page.tsx` |
| Plug animation | `brand/plug/plug.py` (Blender 4.5), then `node brand/plug/export.mjs RENDER_DIR` |
| Brand film | `brand/plug/film.py` renders the 3D shots, `brand/video/logo3d.py` the closing logo, `brand/video/mix.py` the sound, `brand/video/edit.py` the 16:9 and 9:16 cuts |
| Logo files | `brand/logo/` |
| Amazon listings | `amazon/` |

## Going live

The live site is https://freqeffects.com (DNS at GoDaddy, hosted on Vercel). Every push to `main` on GitHub publishes it, so run `npm test` and `npm run build` first. On Vercel, the order settings below go in Project Settings > Environment Variables, then redeploy.

After publishing new or changed pages, run `npm run indexnow` to tell Bing.

## Turning on orders

Copy `.env.example` to `.env.local`.

1. Set `WHATSAPP_NUMBER` and customers can send you their cart as a WhatsApp message. It also switches on the floating "Custom order" button. `CONTACT_EMAIL` adds an email option, and the button stays hidden until one of the two is set.
2. Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` and they pay online instead. Use test keys first. Each order's items and address are saved in the order's Notes in your Razorpay dashboard. Payments are captured automatically.
3. Set `NEXT_PUBLIC_SITE_URL` to your domain before you build for launch. Search links, the sitemap and `llms.txt` all use it.

## Before launch

- Replace the AI-generated product pictures with photos of your own cables.
- Confirm prices, shipping, returns and warranty terms.
- After launch, submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

The previous site is in `archive/old-site-2026-12.zip`.
