import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/JsonLd';

export const metadata: Metadata = { title: 'About our handmade cable workshop', description: 'FreqEffects is a small Indian workshop. We cut, solder and test guitar, patch, XLR and studio cables by hand, to the length you ask for.', alternates: { canonical: '/about' } };
export default function About() {
  return (
    <div className="wrap pb-20">
      <Breadcrumbs trail={[['About', '/about']]} />
      <h1 className="max-w-[13ch] pt-8">A very small cable company</h1>
      <div className="mt-10 grid gap-x-14 gap-y-10 lg:grid-cols-[2fr_3fr]">
        <div className="prose text-lg">
          <p>FreqEffects began a few years ago as a Facebook page, selling guitar and pedal cables to musicians one order at a time.</p>
          <p>The idea has not changed. Buy good cable by the reel, fit Neutrik connectors, solder every joint by hand, and test the result before it leaves.</p>
          <p>We stay small on purpose. It means you can ask for a 73 cm patch cable with a blue sleeve and get exactly that.</p>
          <h2>How each cable is made</h2>
          <ul><li>Cut to your length from the reel.</li><li>Stripped, tinned and soldered by hand.</li><li>Checked for continuity, for signal and by eye.</li><li>Coiled, strapped and packed.</li></ul>
          <p><Link href="/build" className="font-semibold">Build a cable</Link> or <Link href="/contact" className="font-semibold">contact us</Link>.</p>
        </div>
        <Image src="/images/plug-solder-joints.jpg" alt="Inside a jack plug: the cable core and shield soldered to gold contacts" width={1600} height={1200} priority sizes="(min-width: 1024px) 60vw, 100vw" className="w-full self-start object-cover" />
      </div>
    </div>
  );
}
