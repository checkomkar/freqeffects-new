import { categories, products, productPrice, lengthLabel, packLabel } from '@/lib/catalog';
import { policies } from '@/lib/policies';
import { guides } from '@/lib/guides';
import { rupees, site } from '@/lib/site';

export const dynamic = 'force-static';
/** Plain-text summary for AI assistants, always in step with the catalogue. */
export function GET() {
  const u = site.url;
  const text = `# FreqEffects

> ${site.description}

FreqEffects (FQFX) is a small Indian maker of audio cables. Guitar, XLR and studio cables use Neutrik connectors; patch cables come with Neutrik or flat-back (pancake) plugs. Every cable is soldered by hand and tested. Custom lengths are available. Ships across India, dispatched in ${site.dispatchDays}. Lifetime workmanship warranty.

## Products
${products.map((p) => `- [${p.name}](${u}/products/${p.slug}): ${rupees(productPrice(p))} for ${lengthLabel(p.config.length)}, ${packLabel(p.config.pack).toLowerCase()}. ${p.summary} Best for: ${p.bestFor}.`).join('\n')}

## How to choose
${categories.map((c) => `- [${c.title}](${u}/cables/${c.slug}): ${c.answer}`).join('\n')}

## Guides
${guides.map((g) => `- [${g.title}](${u}/guides/${g.slug}): ${g.answer}`).join('\n')}

## Buying
- Orders are paid online by UPI, card or netbanking at ${u}/cart. Delivery is within India only.
${['shipping', 'returns', 'warranty'].map((s) => `- [${policies[s].title}](${u}/policies/${s}): ${policies[s].intro} ${policies[s].sections[0][1]}`).join('\n')}
- [Track an order](${u}/track): with an order number and mobile number.
- [Contact](${u}/contact): custom cables, bulk orders and repairs.

## Common questions
${categories.flatMap((c) => c.faqs).map(([q, a]) => `- ${q} ${a}`).join('\n')}

## Tools
- [Custom cable builder](${u}/build): choose the connector on each end, the cable, the exact length and the colour, with live pricing.
- [Cable tone tool](${u}/#tone): hear how cable length and capacitance change a passive guitar.
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
