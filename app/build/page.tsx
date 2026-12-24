import type { Metadata } from 'next';
import { Builder } from '@/components/Builder';
import { Breadcrumbs, Faq } from '@/components/JsonLd';

export const metadata: Metadata = { title: 'Custom cable builder with live pricing', description: 'Build a custom audio cable. Choose the connector on each end, the cable and the exact length, and see the price at once. Handmade in India.', alternates: { canonical: '/build' } };

export default function Build() {
  return (
    <div className="wrap pb-20">
      <Breadcrumbs trail={[['Build a cable', '/build']]} />
      <h1 className="pt-8">Build a cable</h1>
      <p className="mb-10 mt-4 max-w-[58ch] text-lg">Choose the connector on each end, the cable and the length. We cut, solder and test it to order.</p>
      <Builder />
      <div className="mt-20"><Faq items={[
        ['Can I have a different connector on each end?', 'Yes. Pick each end separately. Straight, right-angle and flat-back guitar jacks can be mixed, and so can XLR and TRS.'],
        ['Why can I not join an XLR to a guitar jack here?', 'XLR and TRS connectors carry a balanced signal on three contacts, and a guitar jack has only two. The wiring depends on what you are connecting, so send us a message and we will check it first.'],
        ['Can I get a length that is not listed?', 'Yes. Type any length in metres, down to the centimetre. The price adjusts automatically.'],
        ['Can I return a custom cable?', 'Cables made to a length you typed in cannot be resold, so we only take them back if something is wrong with them. The workmanship warranty covers them like any other cable.'],
        ['Can you make looms, splitters or cables not shown here?', 'Often, yes. Send us a message with what you want to connect and we will tell you whether we can make it and what it costs.'],
      ]} /></div>
    </div>
  );
}
