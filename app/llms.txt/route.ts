import { categories, products, productPrice, lengthLabel, packLabel } from '@/lib/catalog';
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

## Tools
- [Custom cable builder](${u}/build): choose cable, connectors, exact length and colour, with live pricing.
- [Cable tone tool](${u}/#tone): hear how cable length and capacitance change a passive guitar.
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
