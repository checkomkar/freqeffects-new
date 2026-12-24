import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BrandFilm } from '@/components/BrandFilm';
import { CableChoice, type Choice } from '@/components/CableChoice';
import { Faq } from '@/components/JsonLd';
import { LengthPull } from '@/components/LengthPull';
import { PlugFilm } from '@/components/PlugFilm';
import { Reviews } from '@/components/Reviews';
import { ToneTool } from '@/components/ToneTool';
import { categories, lengthLabel, productBySlug, productPrice, products } from '@/lib/catalog';
import { publicReviews } from '@/lib/review-store';
import { rupees } from '@/lib/site';

export const metadata: Metadata = { alternates: { canonical: '/' } };
export const revalidate = 86400; // also refreshed at once when a review is added

const picks: [slug: string, name: string, line: string, text: string, fact: string][] = [
  ['mogami-2524-instrument-cable', 'Mogami 2524', 'What studios ask us for', 'Low capacitance keeps a passive guitar clear, and a conductive layer keeps it quiet underfoot. Finished with black and gold Neutrik plugs.', '130 pF per metre'],
  ['klotz-ac110-instrument-cable', 'Klotz AC110', 'Keeps the most treble', 'Half the capacitance of Mogami, so a passive guitar loses the least on the way to the amp. The one to pick for long runs and big stages.', '65 pF per metre'],
  ['belden-instrument-cable', 'Belden', 'Thick, plain and hard to kill', 'Built in the spirit of broadcast cable, with nickel plugs that hide their scratches. Made for rehearsal rooms and backline.', 'Nickel Neutrik plugs'],
  ['spectra-instrument-cable', 'Spectra', 'Neutrik plugs, smaller bill', 'Most cables fail at the plug, so we do not cut corners there. You get nickel Neutrik connectors and the same soldering for less.', 'Best first upgrade'],
];
const choices: Choice[] = picks.map(([slug, name, line, text, fact]) => {
  const p = productBySlug(slug)!;
  return { slug, name, line, text, fact, image: p.image, alt: p.alt, price: `${rupees(productPrice(p))} for ${lengthLabel(p.config.length)}` };
});
const range: Record<string, { image: string; line: string }> = {
  instrument: { image: 'mogami-2524-instrument-cable', line: 'Guitar, bass and keys' },
  patch: { image: 'mogami-2319-patch-cables', line: 'Pedal to pedal, from 10 cm' },
  microphone: { image: 'klotz-my206-xlr-cable', line: 'Stage, studio and podcast' },
  balanced: { image: 'mogami-2549-trs-to-xlr-cable', line: 'Interfaces, monitors and racks' },
};

export default async function Home() {
  const reviews = await publicReviews();
  return (
    <>
      <PlugFilm />

      <section>
        <div className="wrap pb-14 pt-16 sm:pb-20 sm:pt-28">
          <h2 className="max-w-[18ch]">Neutrik at both ends. The cable between is your choice</h2>
        </div>
        <CableChoice items={choices} />
      </section>

      <section id="tone" className="bg-black py-20 text-white sm:py-32">
        <div className="wrap">
          <h2 className="max-w-[16ch]">Hear what cable length does to your guitar</h2>
          <p className="mb-14 mt-5 max-w-[52ch] text-lg text-white/85">Every metre takes a little treble from a passive pickup. Strum, pull the slider, and pick the length you can live with.</p>
          <ToneTool />
        </div>
      </section>

      <LengthPull />

      <BrandFilm />

      {reviews.length > 0 && <div className="wrap pt-20 sm:pt-32"><Reviews reviews={reviews} title="What customers say" /></div>}

      <section className="wrap py-20 sm:py-32">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5"><h2 className="max-w-[14ch]">Now find yours</h2><Link href="/shop" className="link py-1 font-semibold">See all {products.length} cables</Link></div>
        <ul className="mt-10 grid gap-x-5 gap-y-10 sm:mt-14 sm:grid-cols-2">
          {categories.map((c) => {
            const from = Math.min(...products.filter((p) => p.config.kind === c.kind).map(productPrice)), p = productBySlug(range[c.kind].image)!;
            return (
              <li key={c.slug}><Link href={`/cables/${c.slug}`} className="group block">
                <Image src={p.image} alt="" width={1600} height={1200} sizes="(min-width: 640px) 50vw, 100vw" className="aspect-[4/3] w-full bg-mist object-cover" />
                <div className="mt-4 flex items-baseline justify-between gap-5"><h3 className="!text-2xl !font-medium decoration-red decoration-2 underline-offset-4 group-hover:underline">{c.title}</h3><span className="num shrink-0">from {rupees(from)}</span></div>
                <p className="mt-1 text-black/70">{range[c.kind].line}</p>
              </Link></li>
            );
          })}
        </ul>
      </section>

      <div className="wrap pb-20 sm:pb-32">
        <Faq items={[
          ['Which cable should I buy for my electric guitar?', 'For a passive guitar straight into an amp, choose Mogami 2524, 3 metres at home or 5 to 6 metres on stage. If your first pedal is buffered, Spectra gives you Neutrik connectors for less.'],
          ['Are these original Neutrik connectors?', 'Yes, on all our guitar, XLR and studio cables, including the least expensive. Patch cables come with Neutrik right-angle plugs or with flat-back plugs, which are not made by Neutrik.'],
          ['Can you make a custom length?', 'Yes. Instrument cables from 50 cm to 10 metres, patch cables from 10 cm to 1 metre, and XLR cables up to 20 metres. Use the cable builder for an instant price.'],
          ['What does the warranty cover?', 'Our soldering and assembly, for the life of the cable. If a joint fails in normal use we repair or replace it.'],
        ]} />
      </div>
    </>
  );
}
